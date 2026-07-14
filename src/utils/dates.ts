import { format, getISOWeek, getISOWeekYear } from 'date-fns';

/** Calendar date key used by daily_quiz_sets / daily_quiz_results. */
export function todayDateString(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

/** ISO week id used by leaderboard_weekly, e.g. "2026-W28". */
export function currentWeekId(date: Date = new Date()): string {
  const year = getISOWeekYear(date);
  const week = getISOWeek(date);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export function ageFromDob(dobMs: number, now: Date = new Date()): number {
  const dob = new Date(dobMs);
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}
