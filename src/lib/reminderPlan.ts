/**
 * Pure reminder planner. Decides WHAT to schedule; src/lib/notifications.ts does the scheduling.
 *
 * - One reminder per active habit, on its scheduled days, at its reminderTime, for the next `days` days.
 * - Today's reminder is dropped if the habit is already logged today, or if the time has passed.
 * - The focus habit (missed last time) gets a gentle "don't miss twice" message instead.
 * - Habit stacking: checking off an anchor schedules a one-off nudge for the habits
 *   stacked after it (see stackNudge), cancelled again once they're logged.
 */
import { isScheduled } from '@/engine/rules';
import type { DateKey, Habit, HabitKind, Log } from '@/engine/types';
import { getT } from '@/i18n';
import { addDaysKey } from '@/lib/date';

/** reminder: one habit at its own time. checkIn: the evening list. comeback: after days away. */
export type ReminderKind = 'reminder' | 'checkIn' | 'comeback';

export interface PlannedReminder {
  kind: ReminderKind;
  /** The habit a reminder is about; null for check-ins and comebacks. */
  habitId: string | null;
  /** Picks the buttons a reminder shows ('Done' or 'Stayed clear'); null for the others. */
  habitKind: HabitKind | null;
  date: DateKey;
  hour: number;
  minute: number;
  title: string;
  body: string;
}

export function parseTime(t: string | null | undefined): { hour: number; minute: number } | null {
  const m = t?.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function reminderCopy(h: Habit, recover: boolean): { title: string; body: string } {
  const t = getT().reminders;
  if (h.kind === 'break') {
    return recover
      ? { title: t.freshDay(h.name), body: t.oneSlip }
      : { title: h.name, body: t.breakCheckIn };
  }
  return recover
    ? {
        title: t.bringBack(h.name),
        body: h.smallVersion ? t.missingOnceWithSmall(h.smallVersion) : t.missingOnce,
      }
    : { title: h.name, body: h.why?.trim() || t.smallStep };
}

interface PlanInput {
  habits: (Habit & { reminderTime?: string | null })[];
  logs: Log[];
  focusId: string | null;
  today: DateKey;
  /** Minutes since local midnight, now. */
  nowMinutes: number;
  days?: number;
  /** iOS keeps at most 64 pending notifications. */
  max?: number;
}

export function planReminders({
  habits,
  logs,
  focusId,
  today,
  nowMinutes,
  days = 7,
  max = 60,
}: PlanInput): PlannedReminder[] {
  const loggedToday = new Set(logs.filter((l) => l.date === today).map((l) => l.habitId));
  const out: PlannedReminder[] = [];

  for (let i = 0; i < days; i++) {
    const date = addDaysKey(today, i);
    for (const h of habits) {
      if (h.state !== 'active') continue;
      const time = parseTime(h.reminderTime);
      if (!time || !isScheduled(h, date)) continue;
      if (i === 0 && (loggedToday.has(h.id) || time.hour * 60 + time.minute <= nowMinutes))
        continue;

      const recover = i === 0 && h.id === focusId;
      out.push({
        kind: 'reminder',
        habitId: h.id,
        habitKind: h.kind ?? 'build',
        date,
        ...time,
        ...reminderCopy(h, recover),
      });
    }
  }

  return out.sort(byTime).slice(0, max);
}

const byTime = (a: PlannedReminder, b: PlannedReminder) =>
  (a.date + formatTime(a.hour, a.minute)).localeCompare(b.date + formatTime(b.hour, b.minute));

/** How long after an anchor is checked off its stacked habit's nudge fires. */
/** Times offered as one-tap chips in the editor and in Settings. */
export const REMINDER_PRESETS = ['07:30', '12:30', '18:00', '21:00'];

export const STACK_NUDGE_MINUTES = 10;

/** Notification copy for "you just did <anchor>, now <habit>". */
export function stackNudge(
  habit: Pick<Habit, 'name'>,
  anchorName: string,
): { title: string; body: string } {
  const t = getT().reminders;
  return { title: t.stackTitle(anchorName, habit.name), body: t.stackBody };
}

/** Most notifications Keystone sends in one day. A habit's own reminders always go out; extras fill what is left. */
export const DAILY_CAP = 4;

/** Days without opening the app after which a comeback note goes out. */
export const COMEBACK_DAYS = [3, 8, 15];
const COMEBACK_TIME = { hour: 18, minute: 30 };

interface NotificationInput extends PlanInput {
  /** Evening check-in time, 'HH:mm'; null = off. */
  checkInTime: string | null;
  comebackNudges: boolean;
}

/**
 * Everything to schedule: each habit's reminders, the evening check-in, and
 * comeback notes for days away. Comebacks sit beyond the reminders, so room is kept for them.
 */
export function planNotifications(input: NotificationInput): PlannedReminder[] {
  const { max = 60 } = input;
  const comebacks = input.comebackNudges ? planComebacks(input) : [];
  const reminders = planReminders({ ...input, max: Infinity });
  const checkIns = planCheckIns(input);
  const daily = capPerDay([...reminders, ...checkIns]).slice(0, max - comebacks.length);
  return capPerDay([...daily, ...comebacks]);
}

/** One note an evening, naming the habits still open that day. */
export function planCheckIns({
  habits,
  logs,
  today,
  nowMinutes,
  checkInTime,
  days = 7,
}: Pick<
  NotificationInput,
  'habits' | 'logs' | 'today' | 'nowMinutes' | 'checkInTime' | 'days'
>): PlannedReminder[] {
  const time = parseTime(checkInTime);
  if (!time) return [];
  const out: PlannedReminder[] = [];
  for (let i = 0; i < days; i++) {
    if (i === 0 && time.hour * 60 + time.minute <= nowMinutes) continue;
    const date = addDaysKey(today, i);
    const open = openHabits(habits, logs, date);
    if (open.length > 0) {
      out.push({
        kind: 'checkIn',
        habitId: null,
        habitKind: null,
        date,
        ...time,
        ...checkInCopy(open),
      });
    }
  }
  return out;
}

/** Scheduled that day, still waiting for an answer. Done-by-default habits never need one. */
function openHabits(habits: Habit[], logs: Log[], date: DateKey): Habit[] {
  const logged = new Set(logs.filter((l) => l.date === date).map((l) => l.habitId));
  return habits.filter(
    (h) => h.state === 'active' && !h.autoDone && isScheduled(h, date) && !logged.has(h.id),
  );
}

function checkInCopy(open: Habit[]): { title: string; body: string } {
  const t = getT().reminders;
  if (open.length === 1) {
    return { title: t.oneStillOpen(open[0].name), body: t.oneStillOpenBody };
  }
  return {
    title: t.manyStillOpen(open.length),
    body: t.manyStillOpenBody(t.listNames(open.map((h) => h.name))),
  };
}

/**
 * Notes for days away. Opening the app re-plans, which pushes them further out,
 * so they only ever fire for someone who has stopped coming back.
 */
export function planComebacks({
  habits,
  today,
}: Pick<NotificationInput, 'habits' | 'today'>): PlannedReminder[] {
  if (!habits.some((h) => h.state === 'active')) return [];
  const copy = getT().reminders.comebacks;
  return COMEBACK_DAYS.map((days, i) => ({
    kind: 'comeback' as const,
    habitId: null,
    habitKind: null,
    date: addDaysKey(today, days),
    ...COMEBACK_TIME,
    ...copy[i],
  }));
}

/** Keep every habit reminder; add check-ins and comebacks only while a day has room. */
function capPerDay(planned: PlannedReminder[]): PlannedReminder[] {
  const perDay = new Map<DateKey, number>();
  const hasRoom = (r: PlannedReminder) => (perDay.get(r.date) ?? 0) < DAILY_CAP;
  const take = (r: PlannedReminder) => perDay.set(r.date, (perDay.get(r.date) ?? 0) + 1);
  const own = planned.filter((r) => r.kind === 'reminder' && take(r));
  const extras = planned.filter((r) => r.kind !== 'reminder' && hasRoom(r) && take(r));
  return [...own, ...extras].sort(byTime);
}
