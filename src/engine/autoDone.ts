/**
 * Done by default: for an active habit with `autoDone`, every scheduled day
 * from activation through today counts as done unless a log says otherwise.
 * The filled-in days are derived on the fly, never stored, and marked `auto`.
 */
import { addDaysKey } from '@/lib/date';

import { isScheduled } from './rules';
import type { DateKey, Habit, Log } from './types';

export function withAutoDone(habits: Habit[], logs: Log[], today: DateKey): Log[] {
  const auto = habits.filter((h) => h.autoDone && h.state === 'active' && h.activatedAt);
  if (auto.length === 0) return logs;

  const logged = new Set(logs.map((l) => `${l.habitId}|${l.date}`));
  const filled: Log[] = [];
  for (const h of auto) {
    for (let d = h.activatedAt!; d <= today; d = addDaysKey(d, 1)) {
      if (isScheduled(h, d) && !logged.has(`${h.id}|${d}`)) {
        filled.push({ habitId: h.id, date: d, value: 'done', auto: true });
      }
    }
  }
  return filled.length === 0 ? logs : [...logs, ...filled];
}
