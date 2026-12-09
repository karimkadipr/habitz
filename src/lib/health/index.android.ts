import {
  aggregateRecord,
  getFeatureStatus,
  getGrantedPermissions,
  getSdkStatus,
  HealthConnectFeature,
  FeatureStatus,
  initialize,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

import { coveredMinutes, dayWindow, type Interval, sleepWindow } from '@/engine/health';
import type { HealthMetric } from '@/engine/types';

import type { HealthSource, HealthTotals } from './types';

const RECORD = {
  steps: 'Steps',
  exerciseMinutes: 'ExerciseSession',
  mindfulMinutes: 'MindfulnessSession',
  sleepHours: 'SleepSession',
} as const;

const range = (w: Interval) => ({
  operator: 'between' as const,
  startTime: new Date(w.start).toISOString(),
  endTime: new Date(w.end).toISOString(),
});

let ready: Promise<boolean> | null = null;

/** Health Connect is built into Android 14+, an app to install on 9–13. */
function ensureReady(): Promise<boolean> {
  ready ??= getSdkStatus()
    .then((s) => (s === SdkAvailabilityStatus.SDK_AVAILABLE ? initialize() : false))
    .catch(() => false);
  return ready;
}

async function mindfulnessSupported(): Promise<boolean> {
  const s = await getFeatureStatus(HealthConnectFeature.MINDFULNESS_SESSION).catch(() => null);
  return s === FeatureStatus.AVAILABLE;
}

async function readOne(metric: HealthMetric, now: Date): Promise<number | undefined> {
  const day = dayWindow(now);
  switch (metric) {
    case 'steps': {
      const r = await aggregateRecord({ recordType: 'Steps', timeRangeFilter: range(day) });
      return r.COUNT_TOTAL;
    }
    case 'exerciseMinutes': {
      const r = await aggregateRecord({
        recordType: 'ExerciseSession',
        timeRangeFilter: range(day),
      });
      return r.EXERCISE_DURATION_TOTAL.inSeconds / 60;
    }
    case 'sleepHours': {
      const r = await aggregateRecord({
        recordType: 'SleepSession',
        timeRangeFilter: range(sleepWindow(now)),
      });
      return r.SLEEP_DURATION_TOTAL > 0 ? r.SLEEP_DURATION_TOTAL / 3600 : undefined;
    }
    case 'mindfulMinutes': {
      if (!(await mindfulnessSupported())) return undefined;
      const { records } = await readRecords('MindfulnessSession', { timeRangeFilter: range(day) });
      const spans = records.map((r) => ({
        start: new Date(r.startTime).getTime(),
        end: new Date(r.endTime).getTime(),
      }));
      return spans.length ? coveredMinutes(spans, day.start, day.end) : undefined;
    }
  }
}

export const healthSource: HealthSource = {
  name: 'Health Connect',
  isAvailable: ensureReady,
  async requestAccess(metrics) {
    if (metrics.length === 0 || !(await ensureReady())) return false;
    const wanted = metrics.map((m) => ({ accessType: 'read' as const, recordType: RECORD[m] }));
    const granted = await requestPermission(wanted).catch(() => []);
    return granted.length > 0;
  },
  async readTotals(metrics, now) {
    if (!(await ensureReady())) return {};
    const granted = await getGrantedPermissions().catch(() => []);
    const canRead = new Set(
      granted
        .filter((p) => p.accessType === 'read')
        .map((p) => ('recordType' in p ? p.recordType : '')),
    );
    const out: HealthTotals = {};
    for (const m of metrics) {
      if (!canRead.has(RECORD[m])) continue;
      const v = await readOne(m, now).catch(() => undefined);
      if (typeof v === 'number') out[m] = v;
    }
    return out;
  },
};
