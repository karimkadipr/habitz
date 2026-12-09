import { describe, expect, it } from '@jest/globals';

import type { Habit } from '@/engine/types';

import { heatmapColumns } from '../heatmapGrid';

const habit: Habit = {
  id: 'h',
  name: 'Read',
  priority: 1,
  state: 'active',
  scheduleDays: [0, 1, 2, 3, 4, 5, 6],
  activatedAt: '2026-11-01',
};

describe('heatmapColumns', () => {
  // 2026-12-08 is a Tuesday.
  const cols = heatmapColumns(habit, [], '2026-12-08', 3);

  it('makes full Monday-first weeks ending with the current one', () => {
    expect(cols).toHaveLength(3);
    expect(cols.every((c) => c.length === 7)).toBe(true);
    expect(cols[0][0].date).toBe('2026-11-23'); // a Monday
    expect(cols[2][0].date).toBe('2026-12-07');
  });

  it('puts today in its weekday row and leaves the rest of the week blank', () => {
    expect(cols[2][1]).toEqual({ date: '2026-12-08', mark: 'future' });
    expect(cols[2].slice(2).every((c) => c.date === null)).toBe(true);
  });

  it('works when today is a Sunday (last row)', () => {
    const sun = heatmapColumns(habit, [], '2026-12-13', 1);
    expect(sun[0].map((c) => c.date)).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ]);
  });
});
