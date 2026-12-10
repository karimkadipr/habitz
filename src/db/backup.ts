/**
 * Backup format: the JSON written by exportAll(). Pure (no DB access), so the
 * parser is unit-tested. Older exports, from before a column existed, get that
 * column's default.
 *
 * Version 1 had levels per habit (a `levels` list, `currentLevel`, `levelSince`,
 * `level` on each log). Levels are gone since version 2: those fields are ignored.
 */
import { isHealthMetric, validGoal } from '@/engine/health';
import { DEFAULT_HABIT_ICON, isHabitIcon } from '@/lib/habitIcons';
import { DEFAULT_HABIT_COLOR, isHabitColor } from '@/theme/habitColors';

import { type HabitRow, type LogRow, type SettingsRow, toAppearance } from './mappers';

export const EXPORT_VERSION = 2;

export interface Backup {
  settings: SettingsRow | null;
  habits: HabitRow[];
  logs: LogRow[];
}

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

const STATES = ['queued', 'active', 'paused', 'archived'] as const;
const VALUES = ['done', 'mini', 'missed', 'skipped'] as const;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const optStr = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const int = (v: unknown): number | null => (Number.isInteger(v) ? (v as number) : null);
const date = (v: unknown): string | null => (typeof v === 'string' && DATE.test(v) ? v : null);
const optDate = (v: unknown): string | null => date(v);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const optTime = (v: unknown): string | null => (typeof v === 'string' && TIME.test(v) ? v : null);

class BadBackup extends Error {}
function need<T>(v: T | null, what: string): T {
  if (v === null) throw new BadBackup(what);
  return v;
}

function habitRow(h: unknown, i: number): HabitRow {
  const at = `Habit ${i + 1}`;
  if (!isObj(h)) throw new BadBackup(`${at} is not an object.`);
  const state = STATES.find((s) => s === h.state);
  const days = Array.isArray(h.scheduleDays) ? h.scheduleDays : null;
  if (!days || days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
    throw new BadBackup(`${at} has invalid schedule days.`);
  }
  const env = Array.isArray(h.environment) ? h.environment : [];
  return {
    id: need(str(h.id), `${at} has no id.`),
    name: need(str(h.name), `${at} has no name.`),
    icon: isHabitIcon(h.icon) ? h.icon : DEFAULT_HABIT_ICON,
    color: isHabitColor(h.color) ? h.color : DEFAULT_HABIT_COLOR,
    kind: h.kind === 'break' ? 'break' : 'build',
    why: optStr(h.why),
    autoDone: h.autoDone === true,
    anchorId: optStr(h.anchorId),
    cue: optStr(h.cue),
    reward: optStr(h.reward),
    environment: env
      .filter(isObj)
      .filter((e) => typeof e.text === 'string')
      .map((e) => ({ text: e.text as string, done: e.done === true })),
    bundle: optStr(h.bundle),
    need: optStr(h.need),
    costAmount: typeof h.costAmount === 'number' && h.costAmount > 0 ? h.costAmount : null,
    costUnit: optStr(h.costUnit),
    ...(isHealthMetric(h.healthMetric) &&
    h.kind !== 'break' &&
    validGoal(h.healthMetric, h.healthGoal as number)
      ? { healthMetric: h.healthMetric, healthGoal: h.healthGoal as number }
      : { healthMetric: null, healthGoal: null }),
    priority: need(int(h.priority), `${at} has no priority.`),
    state: need(state ?? null, `${at} has an unknown state.`),
    scheduleDays: days as number[],
    reminderTime: optStr(h.reminderTime),
    plannedStart: optDate(h.plannedStart),
    activatedAt: optDate(h.activatedAt),
    createdAt: need(date(h.createdAt), `${at} has no creation date.`),
  };
}

export function parseBackup(json: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, error: "This file isn't valid JSON." };
  }
  if (!isObj(raw) || raw.app !== 'keystone') {
    return { ok: false, error: "This isn't a Habitz export." };
  }
  if (typeof raw.version !== 'number' || raw.version > EXPORT_VERSION) {
    return { ok: false, error: 'This export comes from a newer version of Habitz.' };
  }
  if (!Array.isArray(raw.habits) || !Array.isArray(raw.logs)) {
    return { ok: false, error: 'The export is missing habits or logs.' };
  }

  try {
    const habits = raw.habits.map(habitRow);
    const ids = new Set(habits.map((h) => h.id));
    if (ids.size !== habits.length) throw new BadBackup('Two habits share the same id.');
    for (const h of habits) if (h.anchorId && !ids.has(h.anchorId)) h.anchorId = null;

    const seen = new Set<string>();
    const logs: LogRow[] = raw.logs.flatMap((l, i) => {
      if (!isObj(l) || !ids.has(str(l.habitId) ?? '')) return [];
      const value = VALUES.find((v) => v === l.value);
      const row = {
        habitId: l.habitId as string,
        date: need(date(l.date), `Log ${i + 1} has an invalid date.`),
        value: need(value ?? null, `Log ${i + 1} has an unknown value.`),
        note: optStr(l.note),
      };
      const key = `${row.habitId}@${row.date}`;
      if (seen.has(key)) return []; // one log per habit per day
      seen.add(key);
      return [row];
    });

    const s = isObj(raw.settings) ? raw.settings : null;
    const settings: SettingsRow | null = s
      ? {
          id: 1,
          maxActive: Math.min(5, Math.max(1, int(s.maxActive) ?? 3)),
          onboarded: s.onboarded === true,
          lastReviewOn: optDate(s.lastReviewOn),
          defaultReminderTime: optTime(s.defaultReminderTime),
          appearance: toAppearance(s.appearance),
          // Older backups predate these: keep the defaults.
          checkInTime: 'checkInTime' in s ? optTime(s.checkInTime) : '20:00',
          comebackNudges: s.comebackNudges !== false,
        }
      : null;

    return { ok: true, backup: { settings, habits, logs } };
  } catch (e) {
    if (e instanceof BadBackup) return { ok: false, error: e.message };
    throw e;
  }
}
