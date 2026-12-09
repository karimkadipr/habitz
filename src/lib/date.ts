import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';

import type { DateKey } from '@/engine/types';

/** Local-time calendar day key, e.g. '2026-12-08'. */
export function toDateKey(date: Date): DateKey {
  return format(date, 'yyyy-MM-dd');
}

export function fromDateKey(key: DateKey): Date {
  return parseISO(key);
}

export function todayKey(): DateKey {
  return toDateKey(new Date());
}

export function addDaysKey(key: DateKey, n: number): DateKey {
  return toDateKey(addDays(fromDateKey(key), n));
}

/** Whole calendar days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: DateKey, to: DateKey): number {
  return differenceInCalendarDays(fromDateKey(to), fromDateKey(from));
}

/** 0-6, 0 = Sunday. */
export function weekday(key: DateKey): number {
  return fromDateKey(key).getDay();
}

/** The last `n` day keys ending at `end` (inclusive), oldest first. */
export function lastNDays(end: DateKey, n: number): DateKey[] {
  const endDate = fromDateKey(end);
  return Array.from({ length: n }, (_, i) => toDateKey(addDays(endDate, i - (n - 1))));
}
