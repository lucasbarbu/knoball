/**
 * Knoball Firestore data models — NFL-specific (no multi-sport abstraction).
 */

export type Difficulty = 'easy' | 'medium' | 'hard' | 'elite';
export type DuelDifficulty = 'easy' | 'medium' | 'hard';

export type DuelStatus =
  | 'pending'
  | 'player1_turn'
  | 'player2_turn'
  | 'completed';

export type CoinReason =
  | 'iap_purchase'
  | 'duel_win'
  | 'extra_life'
  | 'extra_spin';

export interface User {
  displayName: string;
  email: string;
  createdAt: number; // ms epoch on client; Timestamp in Firestore
  coinBalance: number;
  totalPoints: number; // lifetime, profile display only
  currentStreak: number;
  friendIds: string[];
  dateOfBirth: number; // ms epoch
  avatarUrl?: string;
  username?: string; // searchable handle
}

export interface QuizQuestion {
  questionId: string;
  difficulty: Difficulty;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  basePointValue: number;
}

export interface DailyQuizSet {
  questions: QuizQuestion[];
}

export interface QuizAnswer {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  timeTakenMs: number;
  /** Computed server-side only. Client may send 0; CF overwrites. */
  pointsAwarded: number;
}

export interface DailyQuizResult {
  userId: string;
  date: string;
  answers: QuizAnswer[];
  totalPoints: number;
  completedAt: number;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  totalPoints: number;
}

export interface WeeklyLeaderboard {
  entries: LeaderboardEntry[];
}

export interface DuelQuestion {
  questionId: string;
  category: string;
  difficulty: DuelDifficulty;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface Duel {
  player1Id: string;
  player2Id: string | 'CPU';
  status: DuelStatus;
  player1Score: number;
  player2Score: number;
  currentQuestionId: string;
  questionIds: string[];
  player1Answers: number[]; // selected indices, -1 = unanswered
  player2Answers: number[];
  expiresAt: number;
  createdAt: number;
}

export interface CoinTransaction {
  userId: string;
  amount: number;
  reason: CoinReason;
  timestamp: number;
}

export interface OfficialRules {
  title: string;
  body: string;
  updatedAt: number;
}

/** Client → CF payload for submitting a daily quiz attempt. */
export interface SubmitDailyQuizRequest {
  date: string;
  answers: Array<{
    questionId: string;
    selectedIndex: number;
    timeTakenMs: number;
  }>;
}

export interface SubmitDailyQuizResponse {
  resultId: string;
  totalPoints: number;
  answers: QuizAnswer[];
  weeklyRank: number;
  currentStreak: number;
}
