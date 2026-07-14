import { httpsCallable } from 'firebase/functions';
import { functions, isDemoMode } from '../config/firebase';
import type { Duel } from '../types/models';
import { DEMO_DUEL_QUESTIONS, demoStore } from './demoStore';
import { track } from './analytics';

const QUESTIONS_PER_DUEL = 6;
const TURN_MS = 36 * 60 * 60 * 1000;

/** CPU bot: weighted accuracy, no real AI. Deterministic-enough for demo. */
function cpuAnswerIndex(correctIndex: number, difficulty: string): number {
  const hitRate = difficulty === 'easy' ? 0.75 : difficulty === 'medium' ? 0.55 : 0.35;
  const roll = Math.random();
  if (roll < hitRate) return correctIndex;
  const wrong = [0, 1, 2, 3].filter((i) => i !== correctIndex);
  return wrong[Math.floor(Math.random() * wrong.length)]!;
}

export async function listDuels(userId: string): Promise<(Duel & { id: string })[]> {
  if (isDemoMode) {
    const duels = await demoStore.getDuels();
    return duels
      .map((d, i) => ({ ...d, id: `duel-${i}` }))
      .filter((d) => d.player1Id === userId || d.player2Id === userId);
  }
  // Live path: query via CF or Firestore rules-scoped query
  const callable = httpsCallable<{ userId: string }, { duels: (Duel & { id: string })[] }>(
    functions,
    'listDuels',
  );
  const res = await callable({ userId });
  return res.data.duels;
}

export async function createCpuDuel(userId: string): Promise<Duel & { id: string }> {
  await track('duel_started', { opponent: 'CPU' });
  const questions = DEMO_DUEL_QUESTIONS.slice(0, QUESTIONS_PER_DUEL);
  for (const q of questions) {
    if (!q.explanation?.trim()) throw new Error(`Missing explanation: ${q.questionId}`);
  }

  const duel: Duel = {
    player1Id: userId,
    player2Id: 'CPU',
    status: 'player1_turn',
    player1Score: 0,
    player2Score: 0,
    currentQuestionId: questions[0]!.questionId,
    questionIds: questions.map((q) => q.questionId),
    player1Answers: questions.map(() => -1),
    player2Answers: questions.map(() => -1),
    expiresAt: Date.now() + TURN_MS,
    createdAt: Date.now(),
  };

  if (isDemoMode) {
    const existing = await demoStore.getDuels();
    existing.unshift(duel);
    await demoStore.saveDuels(existing);
    return { ...duel, id: `duel-0` };
  }

  const callable = httpsCallable<{ opponent: 'CPU' }, { duelId: string; duel: Duel }>(
    functions,
    'createDuel',
  );
  const res = await callable({ opponent: 'CPU' });
  return { ...res.data.duel, id: res.data.duelId };
}

export async function createFriendDuel(
  userId: string,
  friendId: string,
): Promise<Duel & { id: string }> {
  await track('duel_started', { opponent: 'friend' });
  if (isDemoMode) {
    const questions = DEMO_DUEL_QUESTIONS.slice(0, QUESTIONS_PER_DUEL);
    const duel: Duel = {
      player1Id: userId,
      player2Id: friendId,
      status: 'pending',
      player1Score: 0,
      player2Score: 0,
      currentQuestionId: questions[0]!.questionId,
      questionIds: questions.map((q) => q.questionId),
      player1Answers: questions.map(() => -1),
      player2Answers: questions.map(() => -1),
      expiresAt: Date.now() + TURN_MS,
      createdAt: Date.now(),
    };
    const existing = await demoStore.getDuels();
    existing.unshift(duel);
    await demoStore.saveDuels(existing);
    return { ...duel, id: `duel-0` };
  }

  const callable = httpsCallable<
    { opponentId: string },
    { duelId: string; duel: Duel }
  >(functions, 'createDuel');
  const res = await callable({ opponentId: friendId });
  return { ...res.data.duel, id: res.data.duelId };
}

/**
 * Submit one answer for the current player's turn.
 * Coin spends (extra life / spin) are intentionally separate CF endpoints
 * and must never touch Daily Quiz.
 */
export async function submitDuelAnswer(input: {
  duelId: string;
  userId: string;
  questionIndex: number;
  selectedIndex: number;
}): Promise<{
  correct: boolean;
  explanation: string;
  duel: Duel;
  finished: boolean;
}> {
  const questions = DEMO_DUEL_QUESTIONS;
  const q = questions[input.questionIndex];
  if (!q) throw new Error('Invalid question index');

  const correct = input.selectedIndex === q.correctIndex;

  if (isDemoMode) {
    const duels = await demoStore.getDuels();
    const idx = 0;
    const duel = { ...duels[idx]! };
    duel.player1Answers = [...duel.player1Answers];
    duel.player1Answers[input.questionIndex] = input.selectedIndex;
    if (correct) duel.player1Score += 1;

    const next = input.questionIndex + 1;
    if (next >= duel.questionIds.length) {
      // CPU plays its answers immediately
      duel.player2Answers = duel.questionIds.map((_, i) => {
        const qq = questions[i]!;
        return cpuAnswerIndex(qq.correctIndex, qq.difficulty);
      });
      duel.player2Score = duel.player2Answers.reduce((score, ans, i) => {
        return score + (ans === questions[i]!.correctIndex ? 1 : 0);
      }, 0);
      duel.status = 'completed';
      await track('duel_completed', {
        won: duel.player1Score > duel.player2Score ? 1 : 0,
      });
    } else {
      duel.currentQuestionId = duel.questionIds[next]!;
      duel.expiresAt = Date.now() + TURN_MS;
    }

    duels[idx] = duel;
    await demoStore.saveDuels(duels);
    return {
      correct,
      explanation: q.explanation,
      duel,
      finished: duel.status === 'completed',
    };
  }

  const callable = httpsCallable<typeof input, {
    correct: boolean;
    explanation: string;
    duel: Duel;
    finished: boolean;
  }>(functions, 'submitDuelAnswer');
  return (await callable(input)).data;
}

export function getDuelQuestion(questionId: string) {
  return DEMO_DUEL_QUESTIONS.find((q) => q.questionId === questionId);
}

export { QUESTIONS_PER_DUEL };
