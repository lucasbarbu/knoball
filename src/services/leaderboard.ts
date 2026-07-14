import { doc, getDoc } from 'firebase/firestore';
import { db, isDemoMode } from '../config/firebase';
import type { LeaderboardEntry, WeeklyLeaderboard } from '../types/models';
import { buildDemoLeaderboard, currentWeekId, demoStore } from './demoStore';

export async function fetchWeeklyLeaderboard(
  userId: string,
  displayName: string,
): Promise<{ weekId: string; entries: LeaderboardEntry[]; userRank: number }> {
  const weekId = currentWeekId();

  if (isDemoMode) {
    const results = await demoStore.getAllResults();
    const weekPoints = Object.values(results).reduce((s, r) => s + r.totalPoints, 0);
    const entries = buildDemoLeaderboard(userId, displayName, weekPoints);
    const userRank = entries.findIndex((e) => e.userId === userId) + 1;
    return { weekId, entries, userRank };
  }

  const snap = await getDoc(doc(db, 'leaderboard_weekly', weekId));
  const entries = snap.exists()
    ? (snap.data() as WeeklyLeaderboard).entries
    : buildDemoLeaderboard(userId, displayName, 0);

  const sorted = [...entries].sort((a, b) => b.totalPoints - a.totalPoints);
  const userRank = sorted.findIndex((e) => e.userId === userId) + 1 || sorted.length + 1;
  return { weekId, entries: sorted, userRank };
}
