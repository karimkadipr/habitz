/**
 * Android only: lets a tick on the home-screen widget reach the app, even when it is closed.
 *
 * expo-widgets keeps a widget tick in the widget's own stored props. This module watches
 * that storage from the moment the app's process starts (a widget tap starts it) and runs
 * the JS task registered here with the ticked habit ids, so the app can log them.
 */
import { requireOptionalNativeModule } from 'expo';

interface WidgetTapsNative {
  registerTaskAsync(taskName: string): Promise<void>;
  readWidgetProps(widgetName: string): string | null;
}

const native = requireOptionalNativeModule<WidgetTapsNative>('WidgetTaps');

/** What the task receives when the widget's stored ticks change. */
export interface WidgetTapData {
  date: string;
  checked: string[];
}

/** Run `taskName` (defined with TaskManager.defineTask) whenever a habit is ticked on the widget. */
export async function registerWidgetTapTask(taskName: string): Promise<void> {
  await native?.registerTaskAsync(taskName);
}

/** The widget's stored props, including ticks the app hasn't logged yet. */
export function readWidgetProps(widgetName: string): Record<string, unknown> | null {
  const json = native?.readWidgetProps(widgetName);
  if (!json) return null;
  try {
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}
