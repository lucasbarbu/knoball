import { doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions, isDemoMode } from '../config/firebase';
import type {
  DailyQuizSet,
  DailyQuizResult,
  SubmitDailyQuizRequest,
  SubmitDailyQuizResponse,
  OfficialRules,
} from '../types/models';
import {
  demoStore,
  getDemoDailySet,
  scoreDailyAnswersDemo,
  PLACEHOLDER_RULES,
} from './demoStore';
import { todayDateString } from '../utils/dates';
import { track } from './analytics';

function assertExplanations(set: DailyQuizSet) {
  for (const q of set.questions) {
    if (!q.explanation?.trim()) {
      throw new Error(`Content bug: missing explanation for ${q.questionId}`);
    }
  }
}

export async function fetchTodaysQuiz(): Promise<{ date: string; set: DailyQuizSet }> {
  const date = todayDateString();
  if (isDemoMode) {
    const set = getDemoDailySet(date);
    assertExplanations(set);
    return { date, set };
  }

  const snap = await getDoc(doc(db, 'daily_quiz_sets', date));
  if (!snap.exists()) {
    // Fallback to demo content if today's set isn't seeded yet
    const set = getDemoDailySet(date);
    assertExplanations(set);
    return { date, set };
  }
  const set = snap.data() as DailyQuizSet;
  assertExplanations(set);
  return { date, set };
}

export async function fetchExistingResult(
  userId: string,
  date: string,
): Promise<DailyQuizResult | null> {
  if (isDemoMode) {
    return demoStore.getResult(date);
  }
  const id = `${userId}_${date}`;
  const snap = await getDoc(doc(db, 'daily_quiz_results', id));
  return snap.exists() ? (snap.data() as DailyQuizResult) : null;
}

/**
 * Submit answers. Points are NEVER trusted from the client —
 * Cloud Function (or demo scorer mirroring CF) computes them.
 */
export async function submitDailyQuiz(
  userId: string,
  payload: SubmitDailyQuizRequest,
): Promise<SubmitDailyQuizResponse> {
  await track('quiz_completed', { date: payload.date });

  if (isDemoMode) {
    const scored = scoreDailyAnswersDemo(payload.date, userId, payload.answers);
    const result: DailyQuizResult = {
      userId,
      date: payload.date,
      answers: scored.answers,
      totalPoints: scored.totalPoints,
      completedAt: Date.now(),
    };
    await demoStore.saveResult(result);

    const user = await demoStore.getUser();
    if (user) {
      await demoStore.saveUser({
        ...user,
        totalPoints: user.totalPoints + scored.totalPoints,
        currentStreak: (user.currentStreak || 0) + 1,
      });
    }
    return scored;
  }

  const callable = httpsCallable<SubmitDailyQuizRequest, SubmitDailyQuizResponse>(
    functions,
    'submitDailyQuiz',
  );
  const res = await callable(payload);
  return res.data;
}

export async function fetchOfficialRules(): Promise<OfficialRules> {
  if (isDemoMode) return PLACEHOLDER_RULES;
  const snap = await getDocs(query(collection(db, 'official_rules'), limit(1)));
  if (snap.empty) return PLACEHOLDER_RULES;
  return snap.docs[0]!.data() as OfficialRules;
}

export async function searchUsersByUsername(username: string) {
  if (isDemoMode) return [];
  const q = query(
    collection(db, 'users'),
    where('username', '==', username.trim().toLowerCase()),
    limit(10),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as object) }));
}
