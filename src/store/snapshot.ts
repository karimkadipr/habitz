import { db } from '@/db/client';
import { type AppSettings, type HabitWithMeta, toHabits, toLogs, toSettings } from '@/db/mappers';
import { habits, logs, settings } from '@/db/schema';
import { withAutoDone } from '@/engine/autoDone';
import { evaluate } from '@/engine/rules';
import type { Log } from '@/engine/types';
import { todayKey } from '@/lib/date';

export interface Snapshot {
  today: string;
  habits: HabitWithMeta[];
  logs: Log[];
  settings: AppSettings;
  focusId: string | null;
}

/**
 * The same picture `useKeystone` builds, read once and synchronously. For code
 * that runs without a screen: notification buttons and the background refresh.
 */
export function readSnapshotNow(today = todayKey()): Snapshot {
  const all = toHabits(db.select().from(habits).orderBy(habits.priority).all());
  const logList = withAutoDone(all, toLogs(db.select().from(logs).all()), today);
  const s = toSettings(db.select().from(settings).get());
  const { focusId } = evaluate({
    habits: all,
    logs: logList,
    today,
    maxActive: s.maxActive,
    dismissed: new Set(),
  });
  return { today, habits: all, logs: logList, settings: s, focusId };
}
