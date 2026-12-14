import { todayRows } from '@/components/habit/today';
import { isScheduled } from '@/engine/rules';
import { stackOrder } from '@/engine/stacking';
import type { DateKey, Habit, Log } from '@/engine/types';
import { formatDate, getT } from '@/i18n';
import { darkColors, lightColors, type Palette } from '@/theme/colors';
import {
  DEFAULT_HABIT_COLOR,
  type HabitColor,
  habitColors,
  type HabitTint,
} from '@/theme/habitColors';

import { addDaysKey, daysBetween, fromDateKey } from './date';

/** Habits the widget lists, at most (Android scrolls; iPhone shows the first open ones). */
export const WIDGET_ITEMS = 8;
/** Days of timeline written ahead, so the widget turns over at midnight on its own. */
export const WIDGET_DAYS_AHEAD = 2;
/** Widget check-offs older than this are not written back (the day is long gone). */
export const WIDGET_MAX_AGE_DAYS = 3;

export interface WidgetItem {
  id: string;
  name: string;
  /** The cue ("After coffee"), "Stay clear today" for break habits, or empty. */
  line: string;
  /** Already done (or a small version) today. */
  done: boolean;
  tint: { light: HabitTint; dark: HabitTint };
}

export interface WidgetColors {
  bg: string;
  ink: string;
  inkMuted: string;
  primary: string;
  surface: string;
  onPrimary: string;
}

const pick = (p: Palette): WidgetColors => ({
  bg: p.bg,
  ink: p.ink,
  inkMuted: p.inkMuted,
  primary: p.primary,
  surface: p.surface,
  onPrimary: p.onPrimary,
});

/** Theme tokens, handed to the widget (it can't import the theme itself). */
export const WIDGET_COLORS = { light: pick(lightColors), dark: pick(darkColors) };

/**
 * The widget's words, in the app's language. The widget can't call functions, so counts
 * come as lists indexed by how many are done (0 to total): ticks on the widget move the index.
 */
export interface WidgetLabels {
  nothingPlanned: string;
  allDone: string;
  /** "2 of 3 done", by number done. */
  doneOf: string[];
  /** "2 of 3", by number done. */
  countOf: string[];
  /** The check button's label. */
  done: string;
}

/** Props of the Today widget. Plain JSON: they cross into the widget runtime. */
export interface TodayWidgetProps {
  date: DateKey;
  dateLabel: string;
  labels: WidgetLabels;
  items: WidgetItem[];
  done: number;
  total: number;
  /** Ids ticked on the widget itself, not yet written to SQLite. */
  checked: string[];
  colors: typeof WIDGET_COLORS;
}

function line(h: Habit): string {
  const t = getT().widget;
  if (h.kind === 'break') return t.stayClear;
  return h.cue?.trim() ? t.afterCue(h.cue.trim()) : '';
}

function widgetLabels(total: number): WidgetLabels {
  const t = getT().widget;
  const counts = Array.from({ length: total + 1 }, (_, done) => done);
  return {
    nothingPlanned: t.nothingPlanned,
    allDone: t.allDone,
    doneOf: counts.map((done) => t.doneOf(done, total)),
    countOf: counts.map((done) => t.countOf(done, total)),
    done: t.done,
  };
}

type WidgetHabit = Habit & { color?: HabitColor };

/**
 * What the widget shows on `date`: today's habits, open ones first, then those done.
 * For future days there are no logs yet, so everything scheduled is open.
 */
export function widgetProps(
  habits: WidgetHabit[],
  logs: Log[],
  date: DateKey,
  focusId: string | null,
): TodayWidgetProps {
  const rows = todayRows(habits, logs, date);
  return {
    date,
    dateLabel: formatDate(fromDateKey(date), getT().widget.dateFormat),
    labels: widgetLabels(rows.total),
    items: todaysItems(rows.scheduled, logs, date, focusId).slice(0, WIDGET_ITEMS),
    done: rows.done,
    total: rows.total,
    checked: [],
    colors: WIDGET_COLORS,
  };
}

/**
 * Open habits in Today's order with the focus habit on top, then the ones done.
 * Anything answered another way (planned rest, missed) is left out: there is nothing to tick.
 */
function todaysItems(
  scheduled: WidgetHabit[],
  logs: Log[],
  date: DateKey,
  focusId: string | null,
): WidgetItem[] {
  const answers = new Map(logs.filter((l) => l.date === date).map((l) => [l.habitId, l.value]));
  const inOrder = stackOrder(scheduled);
  const open = withFocusFirst(
    inOrder.filter((h) => !answers.has(h.id)),
    focusId,
  );
  const done = inOrder.filter((h) => ['done', 'mini'].includes(answers.get(h.id) ?? ''));
  return [...open.map((h) => toItem(h, false)), ...done.map((h) => toItem(h, true))];
}

function withFocusFirst<H extends Habit>(habits: H[], focusId: string | null): H[] {
  const focus = habits.find((h) => h.id === focusId);
  return focus ? [focus, ...habits.filter((h) => h !== focus)] : habits;
}

function toItem(h: WidgetHabit, done: boolean): WidgetItem {
  const tint = habitColors[h.color ?? DEFAULT_HABIT_COLOR];
  return { id: h.id, name: h.name, line: line(h), done, tint };
}

/** Today plus the next days; only today knows the focus habit and today's logs. */
export function widgetTimeline(
  habits: WidgetHabit[],
  logs: Log[],
  today: DateKey,
  focusId: string | null,
): TodayWidgetProps[] {
  const out = [widgetProps(habits, logs, today, focusId)];
  for (let i = 1; i <= WIDGET_DAYS_AHEAD; i++) {
    out.push(widgetProps(habits, [], addDaysKey(today, i), null));
  }
  return out;
}

/**
 * Check-offs made on the widget that SQLite doesn't have yet. A tap only counts for
 * the day it was made on, for a habit that still exists, is active, is scheduled that
 * day and has nothing logged; anything logged in the app wins.
 */
export function pendingWidgetChecks(
  entries: Pick<TodayWidgetProps, 'date' | 'checked'>[],
  habits: Habit[],
  logs: Log[],
  today: DateKey,
): { habitId: string; date: DateKey }[] {
  const logged = new Set(logs.map((l) => `${l.habitId}@${l.date}`));
  const seen = new Set<string>();
  const out: { habitId: string; date: DateKey }[] = [];
  for (const e of entries) {
    if (!e.date || !Array.isArray(e.checked)) continue;
    const age = daysBetween(e.date, today);
    if (age < 0 || age > WIDGET_MAX_AGE_DAYS) continue;
    for (const habitId of e.checked) {
      const key = `${habitId}@${e.date}`;
      if (seen.has(key) || logged.has(key)) continue;
      const h = habits.find((x) => x.id === habitId);
      if (!h || h.state !== 'active' || !isScheduled(h, e.date)) continue;
      seen.add(key);
      out.push({ habitId, date: e.date });
    }
  }
  return out;
}
