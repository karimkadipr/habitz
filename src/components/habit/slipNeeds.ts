import { slipNeeds } from '@/engine/breaking';
import type { Log } from '@/engine/types';

export const COMMON_NEEDS = ['Bored', 'Stressed', 'Tired', 'Lonely', 'On autopilot', 'Celebrating'];

/** Needs to offer on the slip sheet: the ones you've noted before first, then common ones. */
export function needOptions(habitId: string, logs: Log[], max = 8): string[] {
  const seen = slipNeeds(habitId, logs).map((n) => n.need);
  const lower = new Set(seen.map((n) => n.toLowerCase()));
  return [...seen, ...COMMON_NEEDS.filter((n) => !lower.has(n.toLowerCase()))].slice(0, max);
}
