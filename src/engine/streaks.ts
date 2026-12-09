/**
 * Streaks: scheduled days in a row that were done (or a small version).
 * Days off the schedule and planned rest days are passed over, not counted
 * and not breaking. Today with nothing logged yet doesn't break the streak.
 */
import { addDaysKey } from '@/lib/date';

import { isScheduled } from './rules';
import type { DateKey, Habit, Log } from './types';

type Day = 'count' | 'pass' | 'break';

function dayKinds(habit: Habit, logs: Log[], today: DateKey) {
  const byDate = new Map<DateKey, Log['value']>();
  let first: DateKey | null = habit.activatedAt ?? null;
  for (const l of logs) {
    if (l.habitId !== habit.id) continue;
    byDate.set(l.date, l.value);
    if (!first || l.date < first) first = l.date;
  }
  const kind = (d: DateKey): Day => {
    if (!isScheduled(habit, d)) return 'pass';
    const v = byDate.get(d);
    if (v === 'done' || v === 'mini') return 'count';
    if (v === 'skipped') return 'pass';
    if (!v && d === today) return 'pass';
    // Before activation, an empty day is just not part of the history yet.
    if (!v && habit.activatedAt && d < habit.activatedAt) return 'pass';
    return 'break';
  };
  return { first, kind };
}

/** The streak running into today. */
export function currentStreak(habit: Habit, logs: Log[], today: DateKey): number {
  const { first, kind } = dayKinds(habit, logs, today);
  if (!first) return 0;
  let n = 0;
  for (let d = today; d >= first; d = addDaysKey(d, -1)) {
    const k = kind(d);
    if (k === 'break') break;
    if (k === 'count') n++;
  }
  return n;
}

/** The longest streak ever, up to today. */
export function bestStreak(habit: Habit, logs: Log[], today: DateKey): number {
  const { first, kind } = dayKinds(habit, logs, today);
  if (!first) return 0;
  let best = 0;
  let run = 0;
  for (let d = first; d <= today; d = addDaysKey(d, 1)) {
    const k = kind(d);
    if (k === 'break') run = 0;
    else if (k === 'count') best = Math.max(best, ++run);
  }
  return best;
}
