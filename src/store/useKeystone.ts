import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { type Appearance, type HabitWithMeta, type Language, toHabits, toLogs, toSettings } from '@/db/mappers';
import { dismissals, habits, logs, settings } from '@/db/schema';
import { withAutoDone } from '@/engine/autoDone';
import { evaluate, type Evaluation } from '@/engine/rules';
import type { Log } from '@/engine/types';

import { useToday } from './today';

export interface KeystoneData {
  today: string;
  /** All habits, sorted by priority. */
  habits: HabitWithMeta[];
  logs: Log[];
  maxActive: number;
  onboarded: boolean;
  lastReviewOn: string | null;
  defaultReminderTime: string | null;
  appearance: Appearance;
  /** Evening check-in time; null = off. */
  checkInTime: string | null;
  comebackNudges: boolean;
  language: Language | null;
  /** False until the first read from SQLite has landed. */
  loaded: boolean;
  evaluation: Evaluation;
}

/**
 * The single read path for screens: live data from SQLite + the rules engine.
 * The DB is the source of truth; every write goes through `@/db/repo` and this
 * hook re-renders automatically via SQLite change listeners.
 */
export function useKeystone(): KeystoneData {
  const today = useToday();

  // useLiveQuery watches one table per query, so join in JS.
  const { data: habitRows, updatedAt: habitsAt } = useLiveQuery(
    db.select().from(habits).orderBy(habits.priority),
  );
  const { data: logRows, updatedAt: logsAt } = useLiveQuery(db.select().from(logs));
  const { data: settingsRows, updatedAt: settingsAt } = useLiveQuery(db.select().from(settings));
  const { data: dismissalRows } = useLiveQuery(
    db.select().from(dismissals).where(eq(dismissals.date, today)),
    [today],
  );

  return useMemo(() => {
    const all = toHabits(habitRows);
    // Done-by-default days are filled in here, so every screen and rule sees them.
    const logList = withAutoDone(all, toLogs(logRows), today);
    const s = toSettings(settingsRows[0]);
    return {
      today,
      habits: all,
      logs: logList,
      maxActive: s.maxActive,
      onboarded: s.onboarded,
      lastReviewOn: s.lastReviewOn,
      defaultReminderTime: s.defaultReminderTime,
      appearance: s.appearance,
      checkInTime: s.checkInTime,
      comebackNudges: s.comebackNudges,
      language: s.language,
      loaded: !!habitsAt && !!settingsAt && !!logsAt,
      evaluation: evaluate({
        habits: all,
        logs: logList,
        today,
        maxActive: s.maxActive,
        dismissed: new Set(dismissalRows.map((d) => d.key)),
      }),
    };
  }, [today, habitRows, logRows, settingsRows, dismissalRows, habitsAt, settingsAt, logsAt]);
}
