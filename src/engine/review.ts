/**
 * The weekly review (Plan 2). Pure functions: no React, no DB.
 * The week is the 7 days ending today. Counts use the same scheduled history
 * as every other rule: rest days and skipped days are left out, today only
 * counts once it's logged.
 */
import { addDaysKey, daysBetween, weekday } from '@/lib/date';

import { rules } from './config';
import { dayMarks, scheduledHistory } from './rules';
import type { DateKey, DayMark, Habit, Log } from './types';

export interface HabitWeek {
  habitId: string;
  /** Scheduled days so far this week (logged today included). */
  scheduled: number;
  /** Done or a small version. */
  showedUp: number;
  mini: number;
  missed: number;
  /** One mark per day, oldest first. */
  marks: DayMark[];
}

export interface WeekReview {
  start: DateKey;
  end: DateKey;
  habits: HabitWeek[];
  scheduled: number;
  showedUp: number;
  /** Habits with at least one miss, by priority. */
  slipped: string[];
  /** Habits that showed up on every scheduled day (at least one), by priority. */
  steady: string[];
}

export function weekReview(habits: Habit[], logs: Log[], today: DateKey): WeekReview {
  const start = addDaysKey(today, -6);
  const active = habits.filter((h) => h.state === 'active').sort((a, b) => a.priority - b.priority);

  const weeks = active.map((h): HabitWeek => {
    const week = scheduledHistory(h, logs, today).filter((e) => e.date >= start);
    const count = (v: string) => week.filter((e) => e.value === v).length;
    return {
      habitId: h.id,
      scheduled: week.length,
      showedUp: count('done') + count('mini'),
      mini: count('mini'),
      missed: count('missed'),
      marks: dayMarks(h, logs, today, 7),
    };
  });

  return {
    start,
    end: today,
    habits: weeks,
    scheduled: weeks.reduce((n, w) => n + w.scheduled, 0),
    showedUp: weeks.reduce((n, w) => n + w.showedUp, 0),
    slipped: weeks.filter((w) => w.missed > 0).map((w) => w.habitId),
    steady: weeks.filter((w) => w.scheduled > 0 && w.missed === 0).map((w) => w.habitId),
  };
}

/** The most recent review day on or before `today`. */
export function reviewDay(today: DateKey): DateKey {
  const back = (weekday(today) - rules.review.weekday + 7) % 7;
  return addDaysKey(today, -back);
}

/** Offered from the review day for `graceDays`, until it's been done for that week. */
export function reviewDue(today: DateKey, lastReviewOn: DateKey | null): boolean {
  const day = reviewDay(today);
  if (daysBetween(day, today) > rules.review.graceDays) return false;
  return !lastReviewOn || lastReviewOn < day;
}
