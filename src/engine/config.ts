/**
 * Tunable thresholds for the rules engine. See plan.md, "Rules engine".
 * All windows count SCHEDULED days only; 'skipped' days are excluded.
 */
export const rules = {
  consistencyWindowDays: 21,
  stable: { minActiveDays: 21, minConsistency: 0.8, noDoubleMissWithinDays: 14 },
  atRisk: { windowDays: 14, belowConsistency: 0.6 },
  /**
   * Ratio rules (at risk by consistency) need at least this many
   * scheduled days of data, so one bad day on a brand-new habit isn't a verdict.
   */
  minSampleDays: 5,
  defaultMaxActive: 3,
  /** Plan 2 weekly review: offered on this weekday (0 = Sunday), and for `graceDays` after. */
  review: { weekday: 0, graceDays: 2 },
} as const;
