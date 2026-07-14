/**
 * Knoball Cloud Functions (Firebase Functions v2)
 *
 * LEGAL / ARCHITECTURE BOUNDARIES:
 * - All Daily Quiz scoring, leaderboard writes, and coin balance changes happen HERE.
 * - Clients never submit final scores — only answers + timings.
 * - Coin economy endpoints must never read/write daily_quiz_* or leaderboard_weekly.
 *
 * FLAG FOR PRODUCT: speed multiplier curve is a PLACEHOLDER — tune before shipping.
 */

import * as admin from 'firebase-admin';
import { onCall, HttpsError, CallableRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';

admin.initializeApp();
const db = admin.firestore();

const SPEED_FULL_MS = 5_000;
const SPEED_FLOOR_MS = 30_000;
const SPEED_MAX_MULT = 1.0;
const SPEED_MIN_MULT = 0.5;

/** Deterministic only — no randomness (skill contest requirement). */
export function computeSpeedMultiplier(timeTakenMs: number): number {
  const t = Math.max(0, timeTakenMs);
  if (t <= SPEED_FULL_MS) return SPEED_MAX_MULT;
  if (t >= SPEED_FLOOR_MS) return SPEED_MIN_MULT;
  const progress = (t - SPEED_FULL_MS) / (SPEED_FLOOR_MS - SPEED_FULL_MS);
  return SPEED_MAX_MULT - progress * (SPEED_MAX_MULT - SPEED_MIN_MULT);
}

export function computePointsAwarded(
  correct: boolean,
  basePointValue: number,
  timeTakenMs: number,
): number {
  if (!correct) return 0;
  return Math.round(basePointValue * computeSpeedMultiplier(timeTakenMs));
}

function isoWeekId(d = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

function requireAuth(request: CallableRequest): string {
  if (!request.auth?.uid) {
    throw new HttpsError('unauthenticated', 'Sign in required');
  }
  return request.auth.uid;
}

// ---------------------------------------------------------------------------
// Daily Quiz
// ---------------------------------------------------------------------------

type SubmitDailyQuizData = {
  date?: string;
  answers: Array<{
    questionId: string;
    selectedIndex: number;
    timeTakenMs: number;
  }>;
};

export const submitDailyQuiz = onCall(async (request) => {
  const userId = requireAuth(request);
  const data = request.data as SubmitDailyQuizData;
  const date = data.date || todayString();
  const answers = data.answers;

  if (!Array.isArray(answers) || answers.length === 0) {
    throw new HttpsError('invalid-argument', 'answers required');
  }

  const resultId = `${userId}_${date}`;
  const existing = await db.collection('daily_quiz_results').doc(resultId).get();
  if (existing.exists) {
    throw new HttpsError('already-exists', 'Already completed today');
  }

  const setSnap = await db.collection('daily_quiz_sets').doc(date).get();
  if (!setSnap.exists) {
    throw new HttpsError('not-found', 'No quiz set for date');
  }

  const set = setSnap.data() as {
    questions: Array<{
      questionId: string;
      correctIndex: number;
      basePointValue: number;
      explanation: string;
    }>;
  };

  for (const q of set.questions) {
    if (!q.explanation?.trim()) {
      throw new HttpsError(
        'failed-precondition',
        `Content bug: missing explanation for ${q.questionId}`,
      );
    }
  }

  const scored = answers.map((a) => {
    const q = set.questions.find((x) => x.questionId === a.questionId);
    if (!q) {
      return {
        questionId: a.questionId,
        selectedIndex: a.selectedIndex,
        correct: false,
        timeTakenMs: a.timeTakenMs,
        pointsAwarded: 0,
      };
    }
    const correct = a.selectedIndex === q.correctIndex;
    return {
      questionId: a.questionId,
      selectedIndex: a.selectedIndex,
      correct,
      timeTakenMs: a.timeTakenMs,
      pointsAwarded: computePointsAwarded(correct, q.basePointValue, a.timeTakenMs),
    };
  });

  const totalPoints = scored.reduce((s, a) => s + a.pointsAwarded, 0);

  await db.collection('daily_quiz_results').doc(resultId).set({
    userId,
    date,
    answers: scored,
    totalPoints,
    completedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const userRef = db.collection('users').doc(userId);
  const userSnap = await userRef.get();
  const displayName = (userSnap.data()?.displayName as string) || 'Fan';
  const prevStreak = (userSnap.data()?.currentStreak as number) || 0;

  await userRef.update({
    totalPoints: admin.firestore.FieldValue.increment(totalPoints),
    currentStreak: prevStreak + 1,
  });

  const weekId = isoWeekId();
  const weekRef = db.collection('leaderboard_weekly').doc(weekId);
  await db.runTransaction(async (tx) => {
    const weekSnap = await tx.get(weekRef);
    const entries: Array<{ userId: string; displayName: string; totalPoints: number }> =
      weekSnap.exists ? (weekSnap.data()?.entries ?? []) : [];
    const idx = entries.findIndex((e) => e.userId === userId);
    if (idx >= 0) {
      entries[idx]!.totalPoints += totalPoints;
      entries[idx]!.displayName = displayName;
    } else {
      entries.push({ userId, displayName, totalPoints });
    }
    entries.sort((a, b) => b.totalPoints - a.totalPoints);
    tx.set(weekRef, { entries }, { merge: true });
  });

  const weekSnap = await weekRef.get();
  const entries = (weekSnap.data()?.entries ?? []) as Array<{ userId: string }>;
  const weeklyRank = entries.findIndex((e) => e.userId === userId) + 1;

  return {
    resultId,
    totalPoints,
    answers: scored,
    weeklyRank,
    currentStreak: prevStreak + 1,
  };
});

// ---------------------------------------------------------------------------
// Duels
// ---------------------------------------------------------------------------

const TURN_MS = 36 * 60 * 60 * 1000;
const QUESTIONS_PER_DUEL = 6;

export const createDuel = onCall(async (request) => {
  const player1Id = requireAuth(request);
  const payload = request.data as { opponent?: string; opponentId?: string };
  const opponent = payload.opponent === 'CPU' ? 'CPU' : payload.opponentId;
  if (!opponent) {
    throw new HttpsError('invalid-argument', 'opponent required');
  }

  const qs = await db.collection('duel_questions').limit(QUESTIONS_PER_DUEL).get();
  if (qs.size < QUESTIONS_PER_DUEL) {
    throw new HttpsError('failed-precondition', 'Not enough duel questions');
  }

  const questionIds = qs.docs.map((d) => d.id);
  for (const docSnap of qs.docs) {
    if (!docSnap.data().explanation?.trim()) {
      throw new HttpsError('failed-precondition', `Missing explanation: ${docSnap.id}`);
    }
  }

  const duel = {
    player1Id,
    player2Id: opponent,
    status: opponent === 'CPU' ? 'player1_turn' : 'pending',
    player1Score: 0,
    player2Score: 0,
    currentQuestionId: questionIds[0],
    questionIds,
    player1Answers: questionIds.map(() => -1),
    player2Answers: questionIds.map(() => -1),
    expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + TURN_MS),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  const ref = await db.collection('duels').add(duel);
  return { duelId: ref.id, duel };
});

export const submitDuelAnswer = onCall(async (request) => {
  requireAuth(request);
  const { duelId, questionIndex, selectedIndex } = request.data as {
    duelId: string;
    questionIndex: number;
    selectedIndex: number;
  };

  const ref = db.collection('duels').doc(duelId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Duel not found');
  }

  const duel = snap.data()!;
  const qId = (duel.questionIds as string[])[questionIndex];
  const qSnap = await db.collection('duel_questions').doc(qId).get();
  if (!qSnap.exists) {
    throw new HttpsError('not-found', 'Question not found');
  }

  const q = qSnap.data()!;
  const correct = selectedIndex === q.correctIndex;

  const player1Answers = [...(duel.player1Answers as number[])];
  player1Answers[questionIndex] = selectedIndex;
  let player1Score = duel.player1Score as number;
  if (correct) player1Score += 1;

  const finished = questionIndex + 1 >= (duel.questionIds as string[]).length;
  const update: Record<string, unknown> = {
    player1Answers,
    player1Score,
    expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + TURN_MS),
  };

  if (finished) {
    update.status = 'completed';
  } else {
    update.currentQuestionId = (duel.questionIds as string[])[questionIndex + 1];
  }

  await ref.update(update);
  const next = (await ref.get()).data()!;

  return {
    correct,
    explanation: q.explanation as string,
    duel: next,
    finished,
  };
});

/** Auto-forfeit expired turns every hour. */
export const expireDuelTurns = onSchedule('every 60 minutes', async () => {
  const now = admin.firestore.Timestamp.now();
  const snap = await db
    .collection('duels')
    .where('status', 'in', ['pending', 'player1_turn', 'player2_turn'])
    .where('expiresAt', '<', now)
    .get();

  const batch = db.batch();
  snap.docs.forEach((docSnap) => {
    batch.update(docSnap.ref, { status: 'completed', forfeited: true });
  });
  await batch.commit();
});

// ---------------------------------------------------------------------------
// Coin economy — HARD WALL from Daily Quiz / leaderboard
// ---------------------------------------------------------------------------

export const awardDuelWinCoins = onCall(async (request) => {
  const userId = requireAuth(request);
  const amount = 25;
  await db.collection('users').doc(userId).update({
    coinBalance: admin.firestore.FieldValue.increment(amount),
  });
  await db.collection('coin_transactions').add({
    userId,
    amount,
    reason: 'duel_win',
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { amount };
});

export const spendCoins = onCall(async (request) => {
  const userId = requireAuth(request);
  const reason = (request.data as { reason: string }).reason;
  if (reason !== 'extra_life' && reason !== 'extra_spin') {
    throw new HttpsError('invalid-argument', 'Invalid spend reason');
  }
  const cost = reason === 'extra_life' ? 50 : 30;
  const userRef = db.collection('users').doc(userId);

  await db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);
    const bal = (userSnap.data()?.coinBalance as number) || 0;
    if (bal < cost) {
      throw new HttpsError('failed-precondition', 'Insufficient coins');
    }
    tx.update(userRef, { coinBalance: bal - cost });
  });

  await db.collection('coin_transactions').add({
    userId,
    amount: -cost,
    reason,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { spent: cost, reason };
});

export const verifyIapPurchase = onCall(async (request) => {
  requireAuth(request);
  void request.data;
  throw new HttpsError('unimplemented', 'IAP verification not wired yet');
});
