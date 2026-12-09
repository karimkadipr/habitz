/**
 * The Keystone rules engine. Pure functions: no React, no DB.
 * See plan.md, "Rules engine". Thresholds live in ./config.
 *
 * Vocabulary:
 * - A habit's *history* is its list of scheduled days since it was activated,
 *   each one done / mini / missed. Skipped days (planned rest) and days that
 *   aren't on the schedule are left out entirely. A past scheduled day with no
 *   log counts as missed. Today is only included once it is logged.
 * - All windows ("last 21 days") count entries in that history, i.e. scheduled days.
 */
import { addDaysKey, daysBetween, lastNDays, weekday } from '@/lib/date';

import { rules } from './config';
import type { DateKey, DayMark, Habit, Log, Suggestion } from './types';

export type Outcome = 'done' | 'mini' | 'missed';
export interface Entry {
  date: DateKey;
  value: Outcome;
}

export function isScheduled(habit: Habit, date: DateKey): boolean {
  return habit.scheduleDays.includes(weekday(date));
}

function logsByDate(habitId: string, logs: Log[]): Map<DateKey, Log> {
  const map = new Map<DateKey, Log>();
  for (const l of logs) if (l.habitId === habitId) map.set(l.date, l);
  return map;
}

/** Scheduled, non-skipped days from activation through today (today only if logged). */
export function scheduledHistory(habit: Habit, logs: Log[], today: DateKey): Entry[] {
  if (!habit.activatedAt) return [];
  const byDate = logsByDate(habit.id, logs);
  const out: Entry[] = [];

  for (let d = habit.activatedAt; d <= today; d = addDaysKey(d, 1)) {
    if (!isScheduled(habit, d)) continue;
    const log = byDate.get(d);
    if (log?.value === 'skipped') continue;
    if (log) out.push({ date: d, value: log.value });
    else if (d < today) out.push({ date: d, value: 'missed' });
  }
  return out;
}

/** Scheduled past days with no log. Computed on the fly, never stored. */
export function missedDays(habit: Habit, logs: Log[], today: DateKey): DateKey[] {
  const byDate = logsByDate(habit.id, logs);
  return scheduledHistory(habit, logs, today)
    .filter((e) => e.value === 'missed' && !byDate.has(e.date))
    .map((e) => e.date);
}

/**
 * (done + mini) ÷ scheduled days over the last `window` entries.
 * null when there are fewer than `minSample` entries to judge.
 */
export function consistency(entries: Entry[], window: number, minSample = 1): number | null {
  const recent = entries.slice(-window);
  if (recent.length === 0 || recent.length < minSample) return null;
  const kept = recent.filter((e) => e.value !== 'missed').length;
  return kept / recent.length;
}

function hasDoubleMiss(entries: Entry[]): boolean {
  return entries.some((e, i) => i > 0 && e.value === 'missed' && entries[i - 1].value === 'missed');
}

/** Active ≥ 21 days, consistency ≥ 80%, and no two misses in a row recently. */
export function isStable(habit: Habit, entries: Entry[], today: DateKey): boolean {
  const s = rules.stable;
  if (!habit.activatedAt || daysBetween(habit.activatedAt, today) < s.minActiveDays) return false;
  const c = consistency(entries, rules.consistencyWindowDays);
  if (c === null || c < s.minConsistency) return false;
  return !hasDoubleMiss(entries.slice(-s.noDoubleMissWithinDays));
}

/** The last scheduled day was missed (never miss twice), or the recent trend is low. */
export function isAtRisk(entries: Entry[]): boolean {
  const last = entries.at(-1);
  if (!last) return false;
  if (last.value === 'missed') return true;
  const c = consistency(entries, rules.atRisk.windowDays, rules.minSampleDays);
  return c !== null && c < rules.atRisk.belowConsistency;
}

export interface HabitStatus {
  habitId: string;
  history: Entry[];
  consistency: number | null;
  stable: boolean;
  atRisk: boolean;
}

export function habitStatus(habit: Habit, logs: Log[], today: DateKey): HabitStatus {
  const history = scheduledHistory(habit, logs, today);
  return {
    habitId: habit.id,
    history,
    consistency: consistency(history, rules.consistencyWindowDays),
    stable: isStable(habit, history, today),
    atRisk: isAtRisk(history),
  };
}

/**
 * Every done or small-version day is a vote for the identity behind the habit.
 * All time, across pauses: votes are never taken back.
 */
export function votes(habitId: string, logs: Log[]): number {
  return logs.filter((l) => l.habitId === habitId && (l.value === 'done' || l.value === 'mini'))
    .length;
}

/** Stable key used to remember a dismissed suggestion for the day. */
export function suggestionKey(s: Pick<Suggestion, 'kind' | 'habitId'>): string {
  return `${s.kind}:${s.habitId}`;
}

export interface EvaluateInput {
  habits: Habit[];
  logs: Log[];
  today: DateKey;
  maxActive: number;
  /** suggestionKey()s dismissed today. */
  dismissed?: ReadonlySet<string>;
}

export interface Evaluation {
  /** Active habits only, keyed by id. */
  statuses: Record<string, HabitStatus>;
  /** The highest-priority active habit at risk. At most one. */
  focusId: string | null;
  /** In the order they should be offered. */
  suggestions: Suggestion[];
}

const byPriority = (a: Habit, b: Habit) => a.priority - b.priority;

export function evaluate({ habits, logs, today, maxActive, dismissed }: EvaluateInput): Evaluation {
  const active = habits.filter((h) => h.state === 'active').sort(byPriority);
  const queued = habits.filter((h) => h.state === 'queued').sort(byPriority);

  const statuses: Record<string, HabitStatus> = {};
  for (const h of active) statuses[h.id] = habitStatus(h, logs, today);

  const focus = active.find((h) => statuses[h.id].atRisk) ?? null;
  const out: Suggestion[] = [];

  // 1. Bring back the most important habit that slipped.
  if (focus) out.push({ kind: 'recover', habitId: focus.id });

  // 2. Unlock the next habit only once nothing needs bringing back.
  if (!focus) {
    const next = queued[0];
    const allStable = active.every((h) => statuses[h.id].stable);
    if (next && allStable && active.length < maxActive) {
      if (next.plannedStart && next.plannedStart > today) {
        out.push({ kind: 'waitingForStart', habitId: next.id, startsOn: next.plannedStart });
      } else {
        out.push({ kind: 'unlock', habitId: next.id });
      }
    }
  }

  return {
    statuses,
    focusId: focus?.id ?? null,
    suggestions: dismissed ? out.filter((s) => !dismissed.has(suggestionKey(s))) : out,
  };
}

/** Priorities 1..n in the given order. */
export function reprioritize(orderedIds: string[]): { id: string; priority: number }[] {
  return orderedIds.map((id, i) => ({ id, priority: i + 1 }));
}

export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** The last `n` calendar days for a DotStrip / Heatmap, oldest first. */
export function dayMarks(habit: Habit, logs: Log[], today: DateKey, n: number): DayMark[] {
  const byDate = logsByDate(habit.id, logs);
  return lastNDays(today, n).map((d): DayMark => {
    const log = byDate.get(d);
    if (log) return log.value === 'skipped' ? 'rest' : log.value;
    if (d > today) return 'future';
    if (!isScheduled(habit, d)) return 'rest';
    if (d === today) return 'future';
    if (!habit.activatedAt || d < habit.activatedAt) return 'rest';
    return 'missed';
  });
}

const sectionRank: Record<Habit['state'], number> = {
  active: 0,
  queued: 1,
  paused: 2,
  archived: 3,
};

/**
 * The canonical priority order: active habits, then the queue, then paused,
 * each by priority. Archived habits are out of the ranking.
 * Writing `reprioritize(sectionOrder(...))` keeps priorities unique and contiguous.
 */
export function sectionOrder(habits: Pick<Habit, 'id' | 'state' | 'priority'>[]): string[] {
  return habits
    .filter((h) => h.state !== 'archived')
    .sort((a, b) => sectionRank[a.state] - sectionRank[b.state] || a.priority - b.priority)
    .map((h) => h.id);
}
