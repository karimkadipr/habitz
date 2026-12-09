import { isScheduled } from './rules';
import type { DateKey, Habit, HealthMetric, Log } from './types';

export interface HealthMetricInfo {
  label: string;
  /** Unit after the number: "8000 steps", "10 min". */
  unit: string;
  defaultGoal: number;
  /** Smallest and largest goal that makes sense. */
  min: number;
  max: number;
}

export const HEALTH_METRICS: Record<HealthMetric, HealthMetricInfo> = {
  steps: { label: 'Steps', unit: 'steps', defaultGoal: 6000, min: 100, max: 100000 },
  mindfulMinutes: { label: 'Mindful minutes', unit: 'min', defaultGoal: 5, min: 1, max: 600 },
  exerciseMinutes: { label: 'Exercise minutes', unit: 'min', defaultGoal: 20, min: 1, max: 600 },
  sleepHours: { label: 'Sleep', unit: 'h', defaultGoal: 7, min: 1, max: 14 },
};

export const HEALTH_METRIC_KEYS = Object.keys(HEALTH_METRICS) as HealthMetric[];

export function isHealthMetric(v: unknown): v is HealthMetric {
  return typeof v === 'string' && v in HEALTH_METRICS;
}

/** A goal is valid when it is a number inside the metric's range. */
export function validGoal(metric: HealthMetric, goal: number | null | undefined): goal is number {
  const m = HEALTH_METRICS[metric];
  return typeof goal === 'number' && Number.isFinite(goal) && goal >= m.min && goal <= m.max;
}

/** The metrics any linked habit needs read today. */
export function linkedMetrics(habits: Habit[]): HealthMetric[] {
  const set = new Set<HealthMetric>();
  for (const h of habits) if (h.state === 'active' && h.healthMetric) set.add(h.healthMetric);
  return HEALTH_METRIC_KEYS.filter((k) => set.has(k));
}

/**
 * Habits that health data has done for today: active build habits linked to a metric,
 * scheduled today, with nothing logged yet, whose total reached the goal.
 * Health data only ever checks off. It never marks a miss: missing data means unknown.
 */
export function healthCheckOffs(
  habits: Habit[],
  logs: Log[],
  today: DateKey,
  totals: Partial<Record<HealthMetric, number>>,
): Habit[] {
  const logged = new Set(logs.filter((l) => l.date === today).map((l) => l.habitId));
  return habits.filter((h) => {
    if (h.state !== 'active' || h.kind === 'break' || !h.healthMetric) return false;
    if (!validGoal(h.healthMetric, h.healthGoal)) return false;
    if (!isScheduled(h, today) || logged.has(h.id)) return false;
    const total = totals[h.healthMetric];
    return typeof total === 'number' && total >= h.healthGoal;
  });
}

/** "6,000 steps", "20 min of exercise", "7 h of sleep". */
export function healthGoalLabel(metric: HealthMetric, goal: number): string {
  const n = goal.toLocaleString('en-US');
  switch (metric) {
    case 'steps':
      return `${n} steps`;
    case 'mindfulMinutes':
      return `${n} mindful min`;
    case 'exerciseMinutes':
      return `${n} min of exercise`;
    case 'sleepHours':
      return `${n} h of sleep`;
  }
}

export interface Interval {
  start: number; // ms since epoch
  end: number;
}

/**
 * Minutes covered by `intervals` inside [from, to], counting overlaps once.
 * Phone and watch often both record the same sleep or session.
 */
export function coveredMinutes(intervals: Interval[], from: number, to: number): number {
  const clipped = intervals
    .map((i) => ({ start: Math.max(i.start, from), end: Math.min(i.end, to) }))
    .filter((i) => i.end > i.start)
    .sort((a, b) => a.start - b.start);
  let total = 0;
  let curStart = -Infinity;
  let curEnd = -Infinity;
  for (const i of clipped) {
    if (i.start > curEnd) {
      if (curEnd > curStart) total += curEnd - curStart;
      curStart = i.start;
      curEnd = i.end;
    } else {
      curEnd = Math.max(curEnd, i.end);
    }
  }
  if (curEnd > curStart) total += curEnd - curStart;
  return total / 60000;
}

/** Hour that splits "last night" from the day: sleep is read from 18:00 the day before. */
export const SLEEP_WINDOW_START_HOUR = 18;

/** From local midnight to now: steps, exercise and mindful minutes. */
export function dayWindow(now: Date): Interval {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return { start: start.getTime(), end: now.getTime() };
}

/** Last night: from 18:00 yesterday to now, but never past 18:00 today (that's tonight). */
export function sleepWindow(now: Date): Interval {
  const start = new Date(now);
  start.setDate(start.getDate() - 1);
  start.setHours(SLEEP_WINDOW_START_HOUR, 0, 0, 0);
  const cutoff = new Date(now);
  cutoff.setHours(SLEEP_WINDOW_START_HOUR, 0, 0, 0);
  return { start: start.getTime(), end: Math.min(now.getTime(), cutoff.getTime()) };
}
