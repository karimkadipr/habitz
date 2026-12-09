import { lt } from 'drizzle-orm';

import type { DateKey } from '@/engine/types';

import { db } from '../client';
import { type AppSettings, defaultSettings } from '../mappers';
import { dismissals, settings } from '../schema';

/** Settings live in a single row with id = 1, created on first write. */
export function updateSettings(patch: Partial<AppSettings>) {
  db.insert(settings)
    .values({ id: 1, ...defaultSettings, ...patch })
    .onConflictDoUpdate({ target: settings.id, set: patch })
    .run();
}

export function dismissSuggestion(key: string, date: DateKey) {
  db.insert(dismissals).values({ key, date }).onConflictDoNothing().run();
}

/** Dismissals only matter for the day they were made. */
export function pruneDismissals(today: DateKey) {
  db.delete(dismissals).where(lt(dismissals.date, today)).run();
}
