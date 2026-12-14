/**
 * Work that runs while Habitz is closed:
 * - the buttons on a reminder ("Done", "Small version", "Stayed clear") log the day;
 * - a tick on the Android home-screen widget logs the habit as done;
 * - a periodic refresh keeps the week of reminders topped up and picks up widget ticks.
 *
 * Tasks must be defined when this module loads (it is imported at the top of the root layout).
 */
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

import { db } from '@/db/client';
import { toLanguage } from '@/db/mappers';
import migrations from '@/db/migrations/migrations';
import { readHabitNow, readLogsNow, setLog } from '@/db/repo';
import { settings } from '@/db/schema';
import { upNext } from '@/engine/stacking';
import type { LogValue } from '@/engine/types';
import { resolveLocale, setCurrentLocale } from '@/i18n';
import { REMINDER_ACTIONS, refreshReminders, scheduleStackNudges } from '@/lib/notifications';
import { pendingWidgetChecks } from '@/lib/widgetData';
import { reconcileWidgetChecks, redrawWidget } from '@/lib/widgetSync';
import { readSnapshotNow } from '@/store/snapshot';

import { registerWidgetTapTask, type WidgetTapData } from '../../modules/widget-taps';

const ACTION_TASK = 'keystone-reminder-action';
const REFRESH_TASK = 'keystone-refresh';
const WIDGET_TAP_TASK = 'habitz-widget-tap';
/** Ask the system to wake the app about every 6 hours. It decides when. */
const REFRESH_MINUTES = 6 * 60;

const ACTION_VALUES: Record<string, LogValue> = {
  [REMINDER_ACTIONS.done]: 'done',
  [REMINDER_ACTIONS.mini]: 'mini',
};

TaskManager.defineTask<Notifications.NotificationTaskPayload>(ACTION_TASK, async ({ data }) => {
  if (data && 'actionIdentifier' in data) await handleReminderResponse(data);
});

TaskManager.defineTask<WidgetTapData>(WIDGET_TAP_TASK, async ({ data }) => {
  if (data?.date && Array.isArray(data.checked)) await logWidgetTicks(data);
});

TaskManager.defineTask(REFRESH_TASK, async () => {
  try {
    await refreshWhileClosed();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

/** Start listening for reminder buttons and register the refresh. Call once the database is open. */
export function startBackgroundWork(): () => void {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener(handleReminderResponse);
  handleLaunchResponse();
  registerTasks();
  return () => sub.remove();
}

/** A button pressed on a reminder: log that day for that habit, quietly. */
async function handleReminderResponse(response: Notifications.NotificationResponse) {
  const value = ACTION_VALUES[response.actionIdentifier];
  const { habitId, date } = reminderData(response);
  if (!value || typeof habitId !== 'string' || typeof date !== 'string') return;
  await prepareClosedAppWork();
  logFromButton(habitId, date, value);
  await Notifications.dismissNotificationAsync(response.notification.request.identifier);
  await refreshReminders();
}

/** In the closed-app task, Android hands the data over as a JSON string (`dataString`). */
type ClosedAppContent = Notifications.NotificationContent & { dataString?: string };

function reminderData(response: Notifications.NotificationResponse): Record<string, unknown> {
  const content: ClosedAppContent = response.notification.request.content;
  if (content.data) return content.data;
  try {
    return content.dataString ? (JSON.parse(content.dataString) as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Habits ticked on the widget: log them, then redraw the widget and the reminders. */
async function logWidgetTicks(ticks: WidgetTapData) {
  await prepareClosedAppWork();
  const { habits, logs, today } = readSnapshotNow();
  for (const { habitId, date } of pendingWidgetChecks([ticks], habits, logs, today)) {
    logFromButton(habitId, date, 'done');
  }
  redrawWidget(readSnapshotNow());
  await refreshReminders();
}

/** A button never overrides an answer already given (it may be replayed when the app opens). */
function logFromButton(habitId: string, date: string, value: LogValue) {
  const habit = readHabitNow(habitId);
  if (!habit || habit.state !== 'active') return;
  if (readLogsNow(habitId).some((l) => l.date === date)) return;
  setLog(habitId, date, value);
  nudgeStackedHabits(habitId, habit.name, date);
}

/** Same as checking off on Today: habits stacked after this one get their nudge. */
function nudgeStackedHabits(anchorId: string, anchorName: string, date: string) {
  const { habits, logs, today } = readSnapshotNow();
  if (date !== today) return;
  const stacked = upNext(habits, logs, today).filter((h) => h.anchorId === anchorId);
  if (stacked.length > 0) scheduleStackNudges(stacked, anchorName);
}

/** The app was opened by a button press (iOS): handle it once, then forget it. */
function handleLaunchResponse() {
  const response = Notifications.getLastNotificationResponse();
  if (!response) return;
  Notifications.clearLastNotificationResponse();
  handleReminderResponse(response);
}

/** Each on its own, so one that fails can't keep the others from registering. */
function registerTasks() {
  const tasks = [
    // Android runs this task for button presses while the app is closed.
    Notifications.registerTaskAsync(ACTION_TASK),
    registerRefresh(),
    Platform.OS === 'android' ? registerWidgetTapTask(WIDGET_TAP_TASK) : null,
  ];
  for (const task of tasks)
    task?.catch((e) => console.warn('Could not register a background task', e));
}

async function registerRefresh() {
  const status = await BackgroundTask.getStatusAsync();
  if (status === BackgroundTask.BackgroundTaskStatus.Restricted) return;
  if (await TaskManager.isTaskRegisteredAsync(REFRESH_TASK)) return;
  await BackgroundTask.registerTaskAsync(REFRESH_TASK, { minimumInterval: REFRESH_MINUTES });
}

async function refreshWhileClosed() {
  await prepareClosedAppWork();
  const { habits, logs } = readSnapshotNow();
  await reconcileWidgetChecks(habits, logs);
  redrawWidget(readSnapshotNow());
  await refreshReminders();
}

/** Open the database and speak the user's language: no screen has set it up for us. */
async function prepareClosedAppWork() {
  await ensureDatabase();
  applySavedLanguage();
}

let migrated: Promise<void> | null = null;

/** Closed-app work can run before the app is ever opened after an update. */
function ensureDatabase(): Promise<void> {
  migrated ??= migrate(db, migrations);
  return migrated;
}

/** The language chosen in Settings, else the phone's, for the text this task writes. */
function applySavedLanguage() {
  const row = db.select({ language: settings.language }).from(settings).get();
  setCurrentLocale(resolveLocale(toLanguage(row?.language)));
}
