import { describe, expect, it } from '@jest/globals';

import { VALLEY_HORIZON, valleyCurve, weeklyConsistency } from '../insights';
import type { Habit, Log } from '../types';

/** Tuesday. */
const TODAY = '2026-12-08';

function habit(over: Partial<Habit> = {}): Habit {
  return {
    id: 'h',
    name: 'Read',
    priority: 1,
    state: 'active',
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    activatedAt: '2026-11-25',
    ...over,
  };
}

const log = (date: string, value: Log['value'] = 'done'): Log => ({
  habitId: 'h',
  date,
  value,
});

describe('weeklyConsistency', () => {
  it('splits into 7-day blocks ending today, oldest first', () => {
    const weeks = weeklyConsistency(habit(), [], TODAY, 3);
    expect(weeks.map((w) => [w.start, w.end])).toEqual([
      ['2026-11-18', '2026-11-24'],
      ['2026-11-25', '2026-12-01'],
      ['2026-12-02', '2026-12-08'],
    ]);
  });

  it('is null before activation and counts done and mini as showing up', () => {
    const logs = [log('2026-11-25'), log('2026-11-26', 'mini'), log('2026-12-08')];
    const [before, first, last] = weeklyConsistency(habit(), logs, TODAY, 3);
    expect(before.ratio).toBeNull();
    expect(first).toMatchObject({ scheduled: 7, showedUp: 2 });
    // Today is logged, so all 7 days count.
    expect(last).toMatchObject({ scheduled: 7, showedUp: 1 });
  });

  it('leaves rest days out', () => {
    const logs = [log('2026-12-08', 'skipped')];
    expect(weeklyConsistency(habit(), logs, TODAY, 1)[0].scheduled).toBe(6);
  });
});

describe('valleyCurve', () => {
  it('is empty for a habit not started', () => {
    expect(valleyCurve(habit({ activatedAt: null }), [], TODAY)).toEqual([]);
    expect(valleyCurve(habit({ activatedAt: '2026-12-09' }), [], TODAY)).toEqual([]);
  });

  it('has one point per day since activation, with cumulative votes', () => {
    const logs = [log('2026-11-25'), log('2026-11-27', 'mini'), log('2026-11-28', 'missed')];
    const points = valleyCurve(habit(), logs, TODAY);
    expect(points).toHaveLength(14);
    expect(points.map((p) => p.votes).slice(0, 4)).toEqual([1, 1, 2, 2]);
  });

  it('keeps results below effort until the horizon, where both reach 1', () => {
    const logs = Array.from({ length: 80 }, (_, i) =>
      log(new Date(Date.UTC(2026, 8, 1 + i)).toISOString().slice(0, 10)),
    );
    const points = valleyCurve(habit({ activatedAt: '2026-09-01' }), logs, TODAY);
    const mid = points[30];
    expect(mid.results).toBeLessThan(mid.effort);
    const at = points[VALLEY_HORIZON - 1];
    expect(at.effort).toBeCloseTo(1);
    expect(at.results).toBeCloseTo(1);
    expect(points.at(-1)?.results).toBeCloseTo(1);
  });
});
