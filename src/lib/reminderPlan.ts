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
import type { DateKey, Habit, Log } from '@/engine/types';
import { addDaysKey } from '@/lib/date';

export interface PlannedReminder {
  habitId: string;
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
  if (h.kind === 'break') {
    return recover
      ? {
          title: `A fresh day for ${h.name}`,
          body: 'One slip changes nothing. Make it hard today.',
        }
      : { title: h.name, body: 'Check in: did you stay clear today?' };
  }
  return recover
    ? {
        title: `Bring ${h.name} back today`,
        body: 'Missing once is fine. A small version counts, even two minutes.',
      }
    : { title: h.name, body: h.why?.trim() || 'A small step today.' };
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
      out.push({ habitId: h.id, date, ...time, ...reminderCopy(h, recover) });
    }
  }

  return out
    .sort((a, b) =>
      (a.date + formatTime(a.hour, a.minute)).localeCompare(b.date + formatTime(b.hour, b.minute)),
    )
    .slice(0, max);
}

/** How long after an anchor is checked off its stacked habit's nudge fires. */
/** Times offered as one-tap chips in the editor and in Settings. */
export const REMINDER_PRESETS = ['07:30', '12:30', '18:00', '21:00'];

export const STACK_NUDGE_MINUTES = 10;

/** Notification copy for "you just did <anchor>, now <habit>". */
export function stackNudge(
  habit: Pick<Habit, 'name'>,
  anchorName: string,
): { title: string; body: string } {
  return { title: `After ${anchorName}: ${habit.name}`, body: 'Now is a good moment.' };
}
