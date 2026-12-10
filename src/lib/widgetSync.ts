import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { readHabitNow, readLogsNow, setLog } from '@/db/repo';
import type { Habit, Log } from '@/engine/types';
import type { KeystoneData } from '@/store/useKeystone';
import { widgetBridge } from '@/widgets/TodayWidget';

import { fromDateKey, todayKey } from './date';
import type { Snapshot } from '@/store/snapshot';

import { pendingWidgetChecks, type TodayWidgetProps, widgetTimeline } from './widgetData';

/** Write ticks made on the widget into SQLite. Returns how many were new. */
export async function reconcileWidgetChecks(habits: Habit[], logs: Log[]): Promise<number> {
  const entries = await widgetBridge.readChecks().catch(() => []);
  const pending = pendingWidgetChecks(entries, habits, logs, todayKey());
  for (const { habitId, date } of pending) setLog(habitId, date, 'done');
  return pending.length;
}

/** Redraw the widget from a snapshot of the data, for work that runs without a screen. */
export function redrawWidget({ habits, logs, today, focusId }: Snapshot) {
  pushTimeline(widgetTimeline(habits, logs, today, focusId));
}

/** Each day takes over at its own midnight; today's entry starts now. */
function pushTimeline(days: TodayWidgetProps[]) {
  try {
    widgetBridge.push(
      days.map((props, i) => ({ date: i === 0 ? new Date() : fromDateKey(props.date), props })),
    );
  } catch {
    // No widget support in this build (e.g. Expo Go): nothing to draw.
  }
}

/**
 * Keep the home-screen widget in step with the data. Mount once, under the tabs.
 * Ticks made on the widget are written back first (on launch and each time the app
 * comes to the front), and only then is the widget redrawn, so a redraw can never
 * wipe a tick the app hasn't stored yet.
 */
export function useWidgetSync({ habits, logs, today, evaluation }: KeystoneData, ready: boolean) {
  // Counts finished write-backs; where the widget can't tick, there is nothing to wait for.
  const [synced, setSynced] = useState(widgetBridge.canCheckOff ? 0 : 1);
  const busy = useRef(false);

  const run = useEffectEvent(() => {
    if (busy.current) return;
    busy.current = true;
    reconcileWidgetChecks(habits, logs).finally(() => {
      busy.current = false;
      setSynced((n) => n + 1);
    });
  });

  // Write back widget ticks: on start and whenever the app returns to the front.
  useEffect(() => {
    if (!ready || !widgetBridge.canCheckOff) return;
    run();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') run();
    });
    return () => sub.remove();
  }, [ready]);

  // Taps while the app is running: store them right away.
  useEffect(() => {
    if (!ready) return;
    return widgetBridge.onCheck((habitId) => {
      const habit = readHabitNow(habitId);
      if (!habit) return;
      const date = todayKey();
      const [p] = pendingWidgetChecks(
        [{ date, checked: [habitId] }],
        [habit],
        readLogsNow(habitId),
        date,
      );
      if (p) setLog(p.habitId, p.date, 'done');
    });
  }, [ready]);

  // Redraw whenever what the widget shows changes, once ticks are written back.
  const timeline = widgetTimeline(habits, logs, today, evaluation.focusId);
  const key = JSON.stringify(timeline);
  useEffect(() => {
    if (!ready || synced === 0 || busy.current) return;
    pushTimeline(JSON.parse(key) as typeof timeline);
  }, [key, ready, synced]);
}
