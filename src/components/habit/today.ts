import { isScheduled } from '@/engine/rules';
import type { DateKey, Habit, Log, LogValue } from '@/engine/types';

import type { CheckState } from './CheckButton';

export function checkState(log: Log | undefined): CheckState {
  return log ? log.value : 'open';
}

/** Tapping the check: anything not done becomes done; done or mini clears (undo). */
export function nextOnTap(state: CheckState): LogValue | null {
  return state === 'done' || state === 'mini' ? null : 'done';
}

export interface TodayRows<H extends Habit> {
  scheduled: H[];
  rest: H[];
  done: number;
  /** Scheduled today, minus planned rest. */
  total: number;
}

/** Active habits split into today's list and rest-day list, by priority, with "x of y". */
export function todayRows<H extends Habit>(habits: H[], logs: Log[], today: DateKey): TodayRows<H> {
  const active = habits.filter((h) => h.state === 'active').sort((a, b) => a.priority - b.priority);
  const todays = new Map(logs.filter((l) => l.date === today).map((l) => [l.habitId, l.value]));
  const scheduled = active.filter((h) => isScheduled(h, today));
  const counted = scheduled.filter((h) => todays.get(h.id) !== 'skipped');
  return {
    scheduled,
    rest: active.filter((h) => !isScheduled(h, today)),
    done: counted.filter((h) => ['done', 'mini'].includes(todays.get(h.id) ?? '')).length,
    total: counted.length,
  };
}
