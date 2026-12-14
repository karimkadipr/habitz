import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { currentLocale, getT, type Locale } from '@/i18n';
import { fromDateKey } from '@/lib/date';
import { upNext } from '@/engine/stacking';
import type { Habit } from '@/engine/types';
import {
  type PlannedReminder,
  planNotifications,
  STACK_NUDGE_MINUTES,
  stackNudge,
} from '@/lib/reminderPlan';
import { readSnapshotNow } from '@/store/snapshot';
import type { KeystoneData } from '@/store/useKeystone';

/** Local notifications only. Nothing leaves the phone. */
const CHANNEL = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Buttons on a habit's reminder. Each logs the day without opening the app. */
export const REMINDER_ACTIONS = { done: 'done', mini: 'mini' } as const;
const CATEGORIES = { build: 'habit-build', break: 'habit-break' } as const;

/** The language the buttons and the channel were last registered in. */
let registered: { locale: Locale; done: Promise<void> } | null = null;

/** Register the buttons and the channel, again whenever the language has changed since. */
function ensureChannel(): Promise<void> {
  const locale = currentLocale();
  if (registered?.locale !== locale) registered = { locale, done: registerChannelAndButtons() };
  return registered.done;
}

async function registerChannelAndButtons() {
  await registerButtons();
  await registerChannel();
}

function registerButtons() {
  const { actions } = getT().reminders;
  const quiet = { opensAppToForeground: false };
  return Promise.all([
    Notifications.setNotificationCategoryAsync(CATEGORIES.build, [
      { identifier: REMINDER_ACTIONS.done, buttonTitle: actions.done, options: quiet },
      { identifier: REMINDER_ACTIONS.mini, buttonTitle: actions.smallVersion, options: quiet },
    ]),
    Notifications.setNotificationCategoryAsync(CATEGORIES.break, [
      { identifier: REMINDER_ACTIONS.done, buttonTitle: actions.stayedClear, options: quiet },
    ]),
  ]);
}

/** Android 13+ only shows the permission prompt once a channel exists. Its name can be renamed later. */
async function registerChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: getT().reminders.channelName,
    importance: AndroidImportance.DEFAULT,
  });
}

/** Ask once, the first time the user sets a reminder. */
export async function ensureNotificationPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return asked.granted;
}

let queue: Promise<void> = Promise.resolve();

/** Every notification call goes through one queue so they never interleave. */
function enqueue(job: () => Promise<void>): Promise<void> {
  queue = queue.then(job).catch((e) => console.warn('Could not schedule reminders', e));
  return queue;
}

type Kind = 'reminder' | 'stack';
const kindOf = (r: Notifications.NotificationRequest): Kind =>
  r.content.data?.kind === 'stack' ? 'stack' : 'reminder';

async function cancelWhere(keep: (r: Notifications.NotificationRequest) => boolean) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  for (const r of all) {
    if (!keep(r)) await Notifications.cancelScheduledNotificationAsync(r.identifier);
  }
}

/** Replace every scheduled time-based reminder with `plan`. Stack nudges are left alone. */
export function applyReminderPlan(plan: PlannedReminder[]): Promise<void> {
  return enqueue(async () => {
    await cancelWhere((r) => kindOf(r) === 'stack');
    // Runs after a change of language too, so the buttons and channel name follow it.
    await ensureChannel();
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted || plan.length === 0) return;
    for (const r of plan) {
      const when = fromDateKey(r.date);
      when.setHours(r.hour, r.minute, 0, 0);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: r.title,
          body: r.body,
          data: { kind: r.kind, habitId: r.habitId, date: r.date },
          ...(r.habitKind ? { categoryIdentifier: CATEGORIES[r.habitKind] } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: when,
          channelId: CHANNEL,
        },
      });
    }
  });
}

/** Everything, stack nudges included (used by "Delete all data"). */
export function cancelAllReminders() {
  return enqueue(() => Notifications.cancelAllScheduledNotificationsAsync());
}

/**
 * The anchor was just checked off: nudge each habit stacked after it a few
 * minutes from now, in case the app is closed by then.
 */
export function scheduleStackNudges(
  stacked: Pick<Habit, 'id' | 'name'>[],
  anchorName: string,
): Promise<void> {
  return enqueue(async () => {
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return;
    await ensureChannel();
    for (const h of stacked) {
      await cancelWhere((r) => !(kindOf(r) === 'stack' && r.content.data?.habitId === h.id));
      await Notifications.scheduleNotificationAsync({
        content: { ...stackNudge(h, anchorName), data: { kind: 'stack', habitId: h.id } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: STACK_NUDGE_MINUTES * 60,
          channelId: CHANNEL,
        },
      });
    }
  });
}

/** Drop stack nudges for habits that are no longer up next (logged, or anchor undone). */
function pruneStackNudges(upNextIds: string[]): Promise<void> {
  return enqueue(() =>
    cancelWhere(
      (r) => kindOf(r) !== 'stack' || upNextIds.includes(String(r.content.data?.habitId)),
    ),
  );
}

type PlanSource = Pick<
  KeystoneData,
  'habits' | 'logs' | 'today' | 'checkInTime' | 'comebackNudges'
> & {
  focusId: string | null;
};

/** Reminders, the evening check-in and comeback notes, as of now. */
function currentPlan(data: PlanSource): PlannedReminder[] {
  const now = new Date();
  return planNotifications({ ...data, nowMinutes: now.getHours() * 60 + now.getMinutes() });
}

/** Re-plan from the database. For code that runs without a screen (buttons, background refresh). */
export function refreshReminders(): Promise<void> {
  const { settings, ...snapshot } = readSnapshotNow();
  return applyReminderPlan(currentPlan({ ...snapshot, ...settings }));
}

/** Keep scheduled reminders in step with the data. Mount once, under the tabs. */
export function useReminderSync(data: KeystoneData, ready: boolean) {
  const { habits, logs, today, evaluation } = data;
  const plan = currentPlan({ ...data, focusId: evaluation.focusId });
  // Only re-schedule when the plan itself changes.
  const key = JSON.stringify(plan);

  useEffect(() => {
    if (ready) applyReminderPlan(JSON.parse(key) as PlannedReminder[]);
  }, [key, ready]);

  const upNextKey = upNext(habits, logs, today)
    .map((h) => h.id)
    .join(',');
  useEffect(() => {
    if (ready) pruneStackNudges(upNextKey ? upNextKey.split(',') : []);
  }, [upNextKey, ready]);
}
