/**
 * FLAG FOR PRODUCT: Daily Quiz speed multiplier curve is a placeholder.
 *
 * Spec: pointsAwarded = 0 if incorrect;
 *       if correct: basePointValue * speedMultiplier
 * where speedMultiplier scales down as timeTakenMs increases.
 *
 * Do NOT ship this curve without tuning together. Legal requires
 * skill-only scoring (accuracy + speed) — no randomness.
 *
 * Placeholder assumptions (for local demo / CF stub only):
 * - Full multiplier (1.0) if answered in ≤ 5s
 * - Linear decay to floor (0.5) by 30s
 * - Cap: never above 1.0, never below 0.5 for correct answers
 */

export const SPEED_FULL_MS = 5_000;
export const SPEED_FLOOR_MS = 30_000;
export const SPEED_MAX_MULT = 1.0;
export const SPEED_MIN_MULT = 0.5;

export const BASE_POINTS: Record<'easy' | 'medium' | 'hard' | 'elite', number> = {
  easy: 100,
  medium: 200,
  hard: 350,
  elite: 500,
};

/** Deterministic speed multiplier — no randomness. */
export function speedMultiplier(timeTakenMs: number): number {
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
  return Math.round(basePointValue * speedMultiplier(timeTakenMs));
}
