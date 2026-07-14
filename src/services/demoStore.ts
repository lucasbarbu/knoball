import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  DailyQuizResult,
  QuizAnswer,
  SubmitDailyQuizResponse,
  User,
  LeaderboardEntry,
  Duel,
} from '../types/models';
import { getDemoDailySet, DEMO_DUEL_QUESTIONS, PLACEHOLDER_RULES } from '../data/demoContent';
import { computePointsAwarded } from '../utils/scoring';
import { currentWeekId, todayDateString } from '../utils/dates';
import { isDemoMode } from '../config/firebase';

const KEYS = {
  user: '@knoball/demo_user',
  results: '@knoball/demo_results',
  duels: '@knoball/demo_duels',
  leaderboard: '@knoball/demo_leaderboard',
};

/** Local demo store so the app is fully usable without Firebase credentials. */
export const demoStore = {
  async getUser(): Promise<(User & { uid: string }) | null> {
    const raw = await AsyncStorage.getItem(KEYS.user);
    return raw ? JSON.parse(raw) : null;
  },

  async saveUser(user: User & { uid: string }) {
    await AsyncStorage.setItem(KEYS.user, JSON.stringify(user));
  },

  async clearUser() {
    await AsyncStorage.removeItem(KEYS.user);
  },

  async getResult(date: string): Promise<DailyQuizResult | null> {
    const all = await this.getAllResults();
    return all[date] ?? null;
  },

  async getAllResults(): Promise<Record<string, DailyQuizResult>> {
    const raw = await AsyncStorage.getItem(KEYS.results);
    return raw ? JSON.parse(raw) : {};
  },

  async saveResult(result: DailyQuizResult) {
    const all = await this.getAllResults();
    all[result.date] = result;
    await AsyncStorage.setItem(KEYS.results, JSON.stringify(all));
  },

  async getDuels(): Promise<Duel[]> {
    const raw = await AsyncStorage.getItem(KEYS.duels);
    return raw ? JSON.parse(raw) : [];
  },

  async saveDuels(duels: Duel[]) {
    await AsyncStorage.setItem(KEYS.duels, JSON.stringify(duels));
  },
};

export { isDemoMode, getDemoDailySet, DEMO_DUEL_QUESTIONS, PLACEHOLDER_RULES };

/**
 * Demo scoring path mirrors Cloud Function rules (accuracy + speed only).
 * FLAG: speed curve is placeholder — see src/utils/scoring.ts
 */
export function scoreDailyAnswersDemo(
  date: string,
  userId: string,
  answers: Array<{ questionId: string; selectedIndex: number; timeTakenMs: number }>,
): SubmitDailyQuizResponse {
  const set = getDemoDailySet(date);
  const scored: QuizAnswer[] = answers.map((a) => {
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

  const totalPoints = scored.reduce((sum, a) => sum + a.pointsAwarded, 0);

  return {
    resultId: `${userId}_${date}`,
    totalPoints,
    answers: scored,
    weeklyRank: 1,
    currentStreak: 1,
  };
}

export function buildDemoLeaderboard(
  userId: string,
  displayName: string,
  totalPoints: number,
): LeaderboardEntry[] {
  const bots: LeaderboardEntry[] = [
    { userId: 'bot-1', displayName: 'GridironGabe', totalPoints: 4200 },
    { userId: 'bot-2', displayName: 'BlitzBailey', totalPoints: 3850 },
    { userId: 'bot-3', displayName: 'CoverTwoChris', totalPoints: 3600 },
    { userId: 'bot-4', displayName: 'RedZoneRiley', totalPoints: 3100 },
    { userId: 'bot-5', displayName: 'AudibleAva', totalPoints: 2800 },
  ];
  const me: LeaderboardEntry = { userId, displayName, totalPoints };
  return [...bots, me].sort((a, b) => b.totalPoints - a.totalPoints);
}

export { currentWeekId, todayDateString };
