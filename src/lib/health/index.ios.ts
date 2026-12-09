import {
  isHealthDataAvailable,
  isProtectedDataAvailable,
  queryCategorySamples,
  queryStatisticsForQuantity,
  requestAuthorization,
} from '@kingstinct/react-native-healthkit';

import { coveredMinutes, dayWindow, type Interval, sleepWindow } from '@/engine/health';
import type { HealthMetric } from '@/engine/types';

import type { HealthSource, HealthTotals } from './types';

const READ = {
  steps: 'HKQuantityTypeIdentifierStepCount',
  exerciseMinutes: 'HKQuantityTypeIdentifierAppleExerciseTime',
  mindfulMinutes: 'HKCategoryTypeIdentifierMindfulSession',
  sleepHours: 'HKCategoryTypeIdentifierSleepAnalysis',
} as const;

/** Sleep analysis values that mean asleep (not in bed or awake). */
const ASLEEP = new Set<number>([1, 3, 4, 5]);

const filterFor = (w: Interval) => ({
  date: { startDate: new Date(w.start), endDate: new Date(w.end) },
});

const toInterval = (s: { startDate: Date; endDate: Date }): Interval => ({
  start: new Date(s.startDate).getTime(),
  end: new Date(s.endDate).getTime(),
});

async function readOne(metric: HealthMetric, now: Date): Promise<number | undefined> {
  const day = dayWindow(now);
  switch (metric) {
    case 'steps': {
      const r = await queryStatisticsForQuantity(READ.steps, ['cumulativeSum'], {
        filter: filterFor(day),
        unit: 'count',
      });
      return r.sumQuantity?.quantity;
    }
    case 'exerciseMinutes': {
      const r = await queryStatisticsForQuantity(READ.exerciseMinutes, ['cumulativeSum'], {
        filter: filterFor(day),
        unit: 'min',
      });
      return r.sumQuantity?.quantity;
    }
    case 'mindfulMinutes': {
      const s = await queryCategorySamples(READ.mindfulMinutes, {
        filter: filterFor(day),
        limit: 0,
      });
      return s.length ? coveredMinutes(s.map(toInterval), day.start, day.end) : undefined;
    }
    case 'sleepHours': {
      const w = sleepWindow(now);
      const s = await queryCategorySamples(READ.sleepHours, { filter: filterFor(w), limit: 0 });
      const asleep = s.filter((x) => ASLEEP.has(Number(x.value)));
      return asleep.length
        ? coveredMinutes(asleep.map(toInterval), w.start, w.end) / 60
        : undefined;
    }
  }
}

export const healthSource: HealthSource = {
  name: 'Apple Health',
  isAvailable: async () => isHealthDataAvailable(),
  async requestAccess(metrics) {
    if (!isHealthDataAvailable() || metrics.length === 0) return false;
    // iOS never says whether reading was refused; a refusal just reads as no data.
    return requestAuthorization({ toRead: metrics.map((m) => READ[m]) });
  },
  async readTotals(metrics, now) {
    // Health data is locked while the phone is; try again next time the app opens.
    if (!isHealthDataAvailable() || !isProtectedDataAvailable()) return {};
    const out: HealthTotals = {};
    for (const m of metrics) {
      const v = await readOne(m, now).catch(() => undefined);
      if (typeof v === 'number') out[m] = v;
    }
    return out;
  },
};
