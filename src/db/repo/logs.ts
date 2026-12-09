import { and, eq } from 'drizzle-orm';

import type { DateKey, LogValue } from '@/engine/types';

import { db } from '../client';
import { logs } from '../schema';

/**
 * One log per habit per day: writing again replaces it.
 * `note` is the need behind a slip (break mode); any other write clears it.
 */
export function setLog(
  habitId: string,
  date: DateKey,
  value: LogValue,
  note: string | null = null,
) {
  const clean = note?.trim() || null;
  db.insert(logs)
    .values({ habitId, date, value, note: clean })
    .onConflictDoUpdate({
      target: [logs.habitId, logs.date],
      set: { value, note: clean },
    })
    .run();
}

/** Back to "not logged" (a past scheduled day then counts as missed again). */
export function clearLog(habitId: string, date: DateKey) {
  db.delete(logs)
    .where(and(eq(logs.habitId, habitId), eq(logs.date, date)))
    .run();
}
