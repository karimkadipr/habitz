/**
 * Insights (Plan 2). Pure functions: no React, no DB.
 */
import { addDaysKey, daysBetween } from '@/lib/date';

import { scheduledHistory } from './rules';
import type { DateKey, Habit, Log } from './types';

export interface WeekPoint {
  start: DateKey;
  end: DateKey;
  scheduled: number;
  showedUp: number;
  /** showedUp ÷ scheduled, null when nothing was scheduled that week. */
  ratio: number | null;
}

/** Consistency per 7-day block ending today, oldest first. Same history as every rule. */
export function weeklyConsistency(
  habit: Habit,
  logs: Log[],
  today: DateKey,
  weeks = 8,
): WeekPoint[] {
  const history = scheduledHistory(habit, logs, today);
  return Array.from({ length: weeks }, (_, i) => {
    const end = addDaysKey(today, -7 * (weeks - 1 - i));
    const start = addDaysKey(end, -6);
    const inWeek = history.filter((e) => e.date >= start && e.date <= end);
    const showedUp = inWeek.filter((e) => e.value !== 'missed').length;
    return {
      start,
      end,
      scheduled: inWeek.length,
      showedUp,
      ratio: inWeek.length > 0 ? showedUp / inWeek.length : null,
    };
  });
}

/** Days for a habit to feel automatic (Lally et al., 2010, median 66). */
export const VALLEY_HORIZON = 66;
const GROWTH = 1.05;

export interface ValleyPoint {
  day: number;
  votes: number;
  /** What you've put in, 0..1 of the horizon: linear in votes. */
  effort: number;
  /** An illustration of results that compound: well below effort until the horizon. */
  results: number;
}

/**
 * The "valley of disappointment": your real votes since activation, against an
 * illustrative compounding curve. `results` is a model, not a measurement.
 */
export function valleyCurve(
  habit: Habit,
  logs: Log[],
  today: DateKey,
  horizon = VALLEY_HORIZON,
): ValleyPoint[] {
  if (!habit.activatedAt || habit.activatedAt > today) return [];
  const counted = new Set(
    logs
      .filter((l) => l.habitId === habit.id && (l.value === 'done' || l.value === 'mini'))
      .map((l) => l.date),
  );
  const scale = GROWTH ** horizon - 1;
  const out: ValleyPoint[] = [];
  let votes = 0;
  const days = daysBetween(habit.activatedAt, today);
  for (let day = 0; day <= days; day++) {
    if (counted.has(addDaysKey(habit.activatedAt, day))) votes++;
    const v = Math.min(votes, horizon);
    out.push({ day, votes, effort: v / horizon, results: (GROWTH ** v - 1) / scale });
  }
  return out;
}
