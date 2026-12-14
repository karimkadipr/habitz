import { slipNeeds } from '@/engine/breaking';
import type { Log } from '@/engine/types';
import { getT } from '@/i18n';

/** Needs most slips come from, in the current language. */
export function commonNeeds(): string[] {
  return getT().slip.commonNeeds;
}

/** Needs to offer on the slip sheet: the ones you've noted before first, then common ones. */
export function needOptions(habitId: string, logs: Log[], max = 8): string[] {
  const seen = slipNeeds(habitId, logs).map((n) => n.need);
  const lower = new Set(seen.map((n) => n.toLowerCase()));
  return [...seen, ...commonNeeds().filter((n) => !lower.has(n.toLowerCase()))].slice(0, max);
}
