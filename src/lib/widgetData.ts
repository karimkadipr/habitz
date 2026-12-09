import { format } from 'date-fns';

import { todayRows } from '@/components/habit/today';
import { isScheduled } from '@/engine/rules';
import { stackOrder } from '@/engine/stacking';
import type { DateKey, Habit, Log } from '@/engine/types';
import { darkColors, lightColors, type Palette } from '@/theme/colors';

import { addDaysKey, daysBetween, fromDateKey } from './date';

/** Habits the widget lists, at most. A small widget shows the first one. */
export const WIDGET_ITEMS = 3;
/** Days of timeline written ahead, so the widget turns over at midnight on its own. */
export const WIDGET_DAYS_AHEAD = 2;
/** Widget check-offs older than this are not written back (the day is long gone). */
export const WIDGET_MAX_AGE_DAYS = 3;

export interface WidgetItem {
  id: string;
  name: string;
  /** The cue ("After coffee"), "Stay clear today" for break habits, or empty. */
  line: string;
}

export interface WidgetColors {
  bg: string;
  ink: string;
  inkMuted: string;
  primary: string;
}

const pick = (p: Palette): WidgetColors => ({
  bg: p.bg,
  ink: p.ink,
  inkMuted: p.inkMuted,
  primary: p.primary,
});

/** Theme tokens, handed to the widget (it can't import the theme itself). */
export const WIDGET_COLORS = { light: pick(lightColors), dark: pick(darkColors) };

/** Props of the Today widget. Plain JSON: they cross into the widget runtime. */
export interface TodayWidgetProps {
  date: DateKey;
  dateLabel: string;
  items: WidgetItem[];
  done: number;
  total: number;
  /** Ids ticked on the widget itself, not yet written to SQLite. */
  checked: string[];
  colors: typeof WIDGET_COLORS;
}

function line(h: Habit): string {
  if (h.kind === 'break') return 'Stay clear today';
  return h.cue?.trim() ? `After ${h.cue.trim()}` : '';
}

/**
 * What the widget shows on `date`: open habits in Today's order, the focus habit first.
 * For future days there are no logs yet, so everything scheduled is open.
 */
export function widgetProps(
  habits: Habit[],
  logs: Log[],
  date: DateKey,
  focusId: string | null,
): TodayWidgetProps {
  const rows = todayRows(habits, logs, date);
  const logged = new Set(logs.filter((l) => l.date === date).map((l) => l.habitId));
  const open = stackOrder(rows.scheduled).filter((h) => !logged.has(h.id));
  const focus = open.find((h) => h.id === focusId);
  const ordered = focus ? [focus, ...open.filter((h) => h !== focus)] : open;
  return {
    date,
    dateLabel: format(fromDateKey(date), 'EEE, MMM d'),
    items: ordered.slice(0, WIDGET_ITEMS).map((h) => ({ id: h.id, name: h.name, line: line(h) })),
    done: rows.done,
    total: rows.total,
    checked: [],
    colors: WIDGET_COLORS,
  };
}

/** Today plus the next days; only today knows the focus habit and today's logs. */
export function widgetTimeline(
  habits: Habit[],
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
