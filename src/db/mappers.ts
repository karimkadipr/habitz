import { isHealthMetric } from '@/engine/health';
import type { Habit, Log } from '@/engine/types';
import { DEFAULT_HABIT_ICON, type HabitIcon, isHabitIcon } from '@/lib/habitIcons';
import { DEFAULT_HABIT_COLOR, type HabitColor, isHabitColor } from '@/theme/habitColors';

import type { habits, logs, settings } from './schema';

export type HabitRow = typeof habits.$inferSelect;
export type LogRow = typeof logs.$inferSelect;
export type SettingsRow = typeof settings.$inferSelect;

export interface AppSettings {
  maxActive: number;
  onboarded: boolean;
  lastReviewOn: string | null;
  defaultReminderTime: string | null;
  appearance: Appearance;
  checkInTime: string | null;
  comebackNudges: boolean;
  /** null = follow the phone. */
  language: Language | null;
}

export type Language = 'en' | 'fr' | 'ar';

export function toLanguage(v: unknown): Language | null {
  return v === 'en' || v === 'fr' || v === 'ar' ? v : null;
}

export type Appearance = 'system' | 'light' | 'dark';

export function toAppearance(v: unknown): Appearance {
  return v === 'light' || v === 'dark' ? v : 'system';
}

export const defaultSettings: AppSettings = {
  maxActive: 3,
  onboarded: false,
  lastReviewOn: null,
  defaultReminderTime: null,
  appearance: 'system',
  checkInTime: '20:00',
  comebackNudges: true,
  language: null,
};

/** Engine Habit + the fields only the UI needs. */
export type HabitWithMeta = Habit & {
  icon: HabitIcon;
  color: HabitColor;
  reminderTime: string | null;
  createdAt: string;
};

/** Habit rows into engine Habits (+ what the UI needs). */
export function toHabits(habitRows: HabitRow[]): HabitWithMeta[] {
  return habitRows.map((h) => {
    return {
      id: h.id,
      name: h.name,
      icon: isHabitIcon(h.icon) ? h.icon : DEFAULT_HABIT_ICON,
      color: isHabitColor(h.color) ? h.color : DEFAULT_HABIT_COLOR,
      kind: h.kind,
      why: h.why,
      autoDone: h.autoDone,
      anchorId: h.anchorId,
      cue: h.cue,
      reward: h.reward,
      environment: h.environment,
      smallVersion: h.smallVersion,
      bundle: h.bundle,
      need: h.need,
      costAmount: h.costAmount,
      costUnit: h.costUnit,
      healthMetric: isHealthMetric(h.healthMetric) ? h.healthMetric : null,
      healthGoal: h.healthGoal,
      priority: h.priority,
      state: h.state,
      scheduleDays: h.scheduleDays,
      plannedStart: h.plannedStart,
      activatedAt: h.activatedAt,
      reminderTime: h.reminderTime,
      createdAt: h.createdAt,
    };
  });
}

export function toLogs(rows: LogRow[]): Log[] {
  return rows.map(({ habitId, date, value, note }) => ({ habitId, date, value, note }));
}

export function toSettings(row: SettingsRow | undefined): AppSettings {
  return row
    ? {
        maxActive: row.maxActive,
        onboarded: row.onboarded,
        lastReviewOn: row.lastReviewOn,
        defaultReminderTime: row.defaultReminderTime,
        appearance: toAppearance(row.appearance),
        checkInTime: row.checkInTime,
        comebackNudges: row.comebackNudges,
        language: toLanguage(row.language),
      }
    : defaultSettings;
}
