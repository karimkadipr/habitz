import type { HealthSource } from './types';

/** Web: no health store. */
export const healthSource: HealthSource = {
  name: null,
  isAvailable: async () => false,
  requestAccess: async () => false,
  readTotals: async () => ({}),
};
