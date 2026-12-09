/**
 * Break-a-habit mode (Plan 2). Pure functions: no React, no DB.
 * A break habit runs on the same rules as any other: 'done' = stayed clear,
 * 'missed' = slipped (logged, or a scheduled day left unlogged). There is no
 * small version of staying clear, and no streak counter.
 */
import { addDaysKey } from '@/lib/date';

import { scheduledHistory } from './rules';
import type { DateKey, Habit, Log } from './types';

export const isBreak = (h: Pick<Habit, 'kind'>) => h.kind === 'break';

/** Scheduled days in the last `days` calendar days (today included once logged) spent clear. */
export function clearDays(habit: Habit, logs: Log[], today: DateKey, days: number): number {
  const from = addDaysKey(today, -(days - 1));
  return scheduledHistory(habit, logs, today).filter((e) => e.date >= from && e.value === 'done')
    .length;
}

export interface CostKept {
  clearDays: number;
  /** clearDays × costAmount. */
  amount: number;
  unit: string;
}

/** The cost card: what staying clear kept over the last `days` days. Null without a cost. */
export function costKept(habit: Habit, logs: Log[], today: DateKey, days = 30): CostKept | null {
  if (!habit.costAmount || habit.costAmount <= 0) return null;
  const n = clearDays(habit, logs, today, days);
  return { clearDays: n, amount: n * habit.costAmount, unit: habit.costUnit?.trim() ?? '' };
}

/** The needs noted on slips, most frequent first. */
export function slipNeeds(habitId: string, logs: Log[]): { need: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const l of logs) {
    const need = l.note?.trim();
    if (l.habitId !== habitId || l.value !== 'missed' || !need) continue;
    counts.set(need, (counts.get(need) ?? 0) + 1);
  }
  return [...counts]
    .map(([need, count]) => ({ need, count }))
    .sort((a, b) => b.count - a.count || a.need.localeCompare(b.need));
}
