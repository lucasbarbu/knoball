export type AuthStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
  Onboarding: undefined;
};

export type DailyStackParamList = {
  DailyHome: undefined;
  DailyPlay: undefined;
  DailyResult: {
    totalPoints: number;
    weeklyRank: number;
    currentStreak: number;
  };
  OfficialRules: undefined;
};

export type DuelsStackParamList = {
  DuelsHome: undefined;
  DuelPlay: { duelId: string };
  DuelResult: {
    playerScore: number;
    opponentScore: number;
    opponentLabel: string;
  };
  InviteFriend: undefined;
};

export type MainTabParamList = {
  Daily: undefined;
  Duels: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
