import { dayMarks } from '@/engine/rules';
import type { DateKey, DayMark, Habit, Log } from '@/engine/types';
import { lastNDays, weekday } from '@/lib/date';

export interface HeatCell {
  date: DateKey | null; // null = later this week
  mark: DayMark;
}

/**
 * `weeks` columns × 7 rows (Monday first), ending with the current week.
 * Days after today in the current week are blank 'future' cells.
 */
export function heatmapColumns(
  habit: Habit,
  logs: Log[],
  today: DateKey,
  weeks: number,
): HeatCell[][] {
  const rowOfToday = (weekday(today) + 6) % 7; // Monday = 0
  const count = (weeks - 1) * 7 + rowOfToday + 1;
  const dates = lastNDays(today, count);
  const marks = dayMarks(habit, logs, today, count);

  const cells: HeatCell[] = dates.map((date, i) => ({ date, mark: marks[i] }));
  while (cells.length < weeks * 7) cells.push({ date: null, mark: 'future' });

  return Array.from({ length: weeks }, (_, c) => cells.slice(c * 7, c * 7 + 7));
}
