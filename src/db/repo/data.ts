import { eq } from 'drizzle-orm';

import type { Log } from '@/engine/types';

import { db } from '../client';
import { defaultSettings, type HabitWithMeta, toHabits, toLogs, toSettings } from '../mappers';
import { dismissals, habits, logs, settings } from '../schema';

import { type Backup, EXPORT_VERSION } from '../backup';

/** Everything on this phone, as one JSON document (the backup path for now). */
export function exportAll(exportedAt: string) {
  return {
    app: 'keystone', // the export format's tag; kept so older backups still import
    version: EXPORT_VERSION,
    exportedAt,
    settings: db.select().from(settings).all()[0] ?? null,
    habits: db.select().from(habits).all(),
    logs: db.select().from(logs).all(),
  };
}

/** Remove every habit, log and setting. Onboarding shows again afterwards. */
export function deleteAllData() {
  db.transaction((tx) => {
    tx.delete(logs).run();
    tx.delete(habits).run();
    tx.delete(dismissals).run();
    tx.delete(settings).run();
  });
}

/**
 * Replace everything on this phone with a parsed backup (see parseBackup).
 * All or nothing: one transaction.
 */
export function importAll(backup: Backup) {
  db.transaction((tx) => {
    tx.delete(logs).run();
    tx.delete(habits).run();
    tx.delete(dismissals).run();
    tx.delete(settings).run();
    for (const h of backup.habits) tx.insert(habits).values(h).run();
    for (const l of backup.logs) tx.insert(logs).values(l).run();
    tx.insert(settings)
      .values(backup.settings ?? { id: 1, ...defaultSettings, onboarded: true })
      .run();
  });
}

/** Synchronous reads, for the few places that can't wait for a live query. */
export function readHabitNow(id: string): HabitWithMeta | undefined {
  const row = db.select().from(habits).where(eq(habits.id, id)).get();
  if (!row) return undefined;
  return toHabits([row])[0];
}

export function readLogsNow(habitId: string): Log[] {
  return toLogs(db.select().from(logs).where(eq(logs.habitId, habitId)).all());
}

/** Nothing stored and never onboarded. */
export function isFirstLaunch(): boolean {
  const s = toSettings(db.select().from(settings).get());
  return !s.onboarded && db.select({ id: habits.id }).from(habits).limit(1).all().length === 0;
}
