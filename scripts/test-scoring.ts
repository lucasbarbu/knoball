/**
 * Lightweight Node test for deterministic Daily Quiz scoring.
 * Run: npx tsx scripts/test-scoring.ts
 * (or node after compile — mirrored logic inlined for zero-deps CI)
 */

const SPEED_FULL_MS = 5_000;
const SPEED_FLOOR_MS = 30_000;
const SPEED_MAX_MULT = 1.0;
const SPEED_MIN_MULT = 0.5;

function speedMultiplier(timeTakenMs: number): number {
  const t = Math.max(0, timeTakenMs);
  if (t <= SPEED_FULL_MS) return SPEED_MAX_MULT;
  if (t >= SPEED_FLOOR_MS) return SPEED_MIN_MULT;
  const progress = (t - SPEED_FULL_MS) / (SPEED_FLOOR_MS - SPEED_FULL_MS);
  return SPEED_MAX_MULT - progress * (SPEED_MAX_MULT - SPEED_MIN_MULT);
}

function computePointsAwarded(
  correct: boolean,
  basePointValue: number,
  timeTakenMs: number,
): number {
  if (!correct) return 0;
  return Math.round(basePointValue * speedMultiplier(timeTakenMs));
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(computePointsAwarded(false, 100, 1000) === 0, 'incorrect => 0');
assert(computePointsAwarded(true, 100, 1000) === 100, 'fast correct => full');
assert(computePointsAwarded(true, 100, 30_000) === 50, 'slow correct => floor');
assert(computePointsAwarded(true, 100, 17_500) === 75, 'mid correct => midpoint');

// Determinism check
const a = computePointsAwarded(true, 350, 8_000);
const b = computePointsAwarded(true, 350, 8_000);
assert(a === b, 'same inputs => same points (no randomness)');

console.log('scoring tests passed');
