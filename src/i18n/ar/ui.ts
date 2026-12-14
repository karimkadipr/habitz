import type { ui as source } from '../en/ui';

export const ui: typeof source = {
  notEnoughDays: 'لا توجد أيام كافية بعد',
  percentConsistency: (pct: number) => `انتظام بنسبة ${pct} بالمئة`,
  priority: (rank: number) => `الأولوية ${rank}`,
};
