import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

/**
 * Local-only storage (SQLite file on the device). No backend.
 * Dates are stored as 'YYYY-MM-DD' strings in the user's local time.
 */
export const habits = sqliteTable('habits', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  /** Key into habitIcons (src/lib/habitIcons.ts). */
  icon: text('icon').notNull().default('leaf'),
  /** Key into habitColors (src/theme/habitColors.ts). */
  color: text('color').notNull().default('moss'),
  /** 'build' = do it; 'break' = stay clear of it (done = stayed clear, missed = slipped). */
  kind: text('kind', { enum: ['build', 'break'] })
    .notNull()
    .default('build'),
  why: text('why'),
  /** Done by default: each scheduled day counts as done unless marked otherwise. */
  autoDone: integer('auto_done', { mode: 'boolean' }).notNull().default(false),
  /** Habit stacking: "After <anchor>, I will…". Another habit's id; cleared when it's deleted. */
  anchorId: text('anchor_id'),
  /** Free-text cue when there's no anchor habit, e.g. 'I pour my coffee'. */
  cue: text('cue'),
  /** What comes after, e.g. 'a slow coffee on the balcony'. */
  reward: text('reward'),
  /** Environment checklist: make it easy (build) or make it hard (break, friction). */
  environment: text('environment', { mode: 'json' })
    .$type<{ text: string; done: boolean }[]>()
    .notNull()
    .default([]),
  /** The 2-minute version, e.g. 'Read one page'. Optional. */
  smallVersion: text('small_version'),
  /** Temptation bundling: 'Only listen to my podcast while I walk'. */
  bundle: text('bundle'),
  /** Break mode: "What need is this filling?" */
  need: text('need'),
  /** Break mode cost card: what one slip costs, e.g. 6 + '€' or 45 + 'minutes'. */
  costAmount: real('cost_amount'),
  costUnit: text('cost_unit'),
  /** Health data that checks the habit off (Plan 2): metric + goal. */
  healthMetric: text('health_metric'),
  healthGoal: real('health_goal'),
  /** 1 = highest priority. Unique and contiguous across non-archived habits. */
  priority: integer('priority').notNull(),
  /** 'queued' | 'active' | 'paused' | 'archived' */
  state: text('state', { enum: ['queued', 'active', 'paused', 'archived'] }).notNull(),
  /** JSON array of weekdays 0-6 (0 = Sunday). */
  scheduleDays: text('schedule_days', { mode: 'json' }).$type<number[]>().notNull(),
  reminderTime: text('reminder_time'), // 'HH:mm'
  plannedStart: text('planned_start'),
  activatedAt: text('activated_at'),
  createdAt: text('created_at').notNull(),
});

export const logs = sqliteTable(
  'logs',
  {
    habitId: text('habit_id')
      .notNull()
      .references(() => habits.id, { onDelete: 'cascade' }),
    date: text('date').notNull(),
    /** done, mini = a smaller version (still counts), missed, skipped = planned rest (not counted). */
    value: text('value', { enum: ['done', 'mini', 'missed', 'skipped'] }).notNull(),
    /** Break mode: the need behind a slip ('Bored', 'Stressed', …). */
    note: text('note'),
  },
  (t) => [uniqueIndex('logs_habit_date').on(t.habitId, t.date), index('logs_date').on(t.date)],
);

export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey(), // single row, id = 1
  maxActive: integer('max_active').notNull().default(3),
  onboarded: integer('onboarded', { mode: 'boolean' }).notNull().default(false),
  /** Day the weekly review was last completed. */
  lastReviewOn: text('last_review_on'),
  /** Reminder time ('HH:mm') new habits start with; null = none. */
  defaultReminderTime: text('default_reminder_time'),
  /** 'system' | 'light' | 'dark'. */
  appearance: text('appearance').notNull().default('system'),
  /** Evening check-in ('HH:mm') listing habits still open; null = off. */
  checkInTime: text('check_in_time').default('20:00'),
  /** Gentle reminders after a few days away from the app. */
  comebackNudges: integer('comeback_nudges', { mode: 'boolean' }).notNull().default(true),
  /** 'en' | 'fr' | 'ar'; null = follow the phone. */
  language: text('language'),
});

/** A suggestion the user dismissed. Hidden for that habit on that day only. */
export const dismissals = sqliteTable(
  'dismissals',
  {
    /** suggestionKey() from the engine, e.g. 'unlock:<habitId>'. */
    key: text('key').notNull(),
    date: text('date').notNull(),
  },
  (t) => [uniqueIndex('dismissals_key_date').on(t.key, t.date)],
);
