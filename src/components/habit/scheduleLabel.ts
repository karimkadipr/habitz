import { getT } from '@/i18n';

/** "Every day", "Weekdays", "Weekends" or "Mon · Wed · Fri" (the week starts on Monday). */
export function scheduleLabel(days: number[]): string {
  const t = getT().habits;
  const set = new Set(days);
  if (set.size === 7) return t.schedule.everyDay;
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return t.schedule.weekdays;
  if (set.size === 2 && set.has(0) && set.has(6)) return t.schedule.weekends;
  return [1, 2, 3, 4, 5, 6, 0]
    .filter((d) => set.has(d))
    .map((d) => t.dayShort[d])
    .join(t.schedule.separator);
}
