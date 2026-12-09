import type { HealthMetric } from '@/engine/types';

export type HealthTotals = Partial<Record<HealthMetric, number>>;

/** Reading health data on this phone. Read-only, on-device. */
export interface HealthSource {
  /** "Apple Health", "Health Connect", or null where there is none. */
  name: string | null;
  isAvailable(): Promise<boolean>;
  /** Ask to read these metrics. Resolves false when the store is missing or the user said no. */
  requestAccess(metrics: HealthMetric[]): Promise<boolean>;
  /** Today's totals (sleep: last night). A metric without data or access is left out. */
  readTotals(metrics: HealthMetric[], now: Date): Promise<HealthTotals>;
}
