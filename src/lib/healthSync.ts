import { useEffect, useEffectEvent } from 'react';
import { AppState } from 'react-native';
import { create } from 'zustand';

import { setLog } from '@/db/repo';
import { healthCheckOffs, linkedMetrics } from '@/engine/health';
import type { DateKey } from '@/engine/types';
import type { KeystoneData } from '@/store/useKeystone';

import { healthSource } from './health';
import type { HealthTotals } from './health/types';
import { todayKey } from './date';

interface HealthState {
  /** Last totals read, for "4,210 of 6,000 steps today". */
  totals: HealthTotals;
  readOn: DateKey | null;
}

export const useHealthStore = create<HealthState>()(() => ({ totals: {}, readOn: null }));

/** Today's totals as last read; empty once the day has turned. */
export function useHealthTotals(today: DateKey): HealthTotals {
  const { totals, readOn } = useHealthStore();
  return readOn === today ? totals : {};
}

let reading = false;

/**
 * Check off habits that health data has done: on launch, when the app comes back to
 * the front and when a link changes. Only ever writes 'done' on today's empty days.
 */
export function useHealthSync({ habits, logs, today }: KeystoneData, ready: boolean) {
  const metricsKey = linkedMetrics(habits).join(',');

  const sync = useEffectEvent(async () => {
    const metrics = linkedMetrics(habits);
    if (reading || metrics.length === 0) return;
    reading = true;
    try {
      const now = new Date();
      const totals = await healthSource.readTotals(metrics, now);
      const day = todayKey();
      useHealthStore.setState({ totals, readOn: day });
      for (const h of healthCheckOffs(habits, logs, day, totals)) {
        setLog(h.id, day, 'done');
      }
    } catch {
      // Health store missing or locked: try again next time.
    } finally {
      reading = false;
    }
  });

  useEffect(() => {
    if (!ready || !metricsKey) return;
    sync();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') sync();
    });
    return () => sub.remove();
  }, [ready, metricsKey, today]);
}
