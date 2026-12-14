import type { ui as source } from '../en/ui';

export const ui: typeof source = {
  notEnoughDays: 'Pas encore assez de jours',
  percentConsistency: (pct: number) => `${pct} pour cent de régularité`,
  priority: (rank: number) => `Priorité ${rank}`,
};
