import { describe, expect, it } from '@jest/globals';

import { clearDays, costKept, isBreak, slipNeeds } from '../breaking';
import type { Habit, Log } from '../types';

/** Tuesday. */
const TODAY = '2026-12-08';

function habit(over: Partial<Habit> = {}): Habit {
  return {
    id: 'h',
    name: 'Scrolling in bed',
    kind: 'break',
    priority: 1,
    state: 'active',
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    activatedAt: '2026-11-01',
    costAmount: 6,
    costUnit: '€',
    ...over,
  };
}

const log = (date: string, value: Log['value'], note?: string, habitId = 'h'): Log => ({
  habitId,
  date,
  value,
  note,
});

describe('isBreak', () => {
  it('defaults to build', () => {
    expect(isBreak(habit())).toBe(true);
    expect(isBreak(habit({ kind: undefined }))).toBe(false);
  });
});

describe('clearDays', () => {
  it('counts clear days inside the window only', () => {
    const logs = [
      log('2026-12-08', 'done'),
      log('2026-12-07', 'missed'),
      log('2026-12-06', 'done'),
      log('2026-12-02', 'done'),
      log('2026-12-01', 'done'), // outside a 7-day window
    ];
    expect(clearDays(habit(), logs, TODAY, 7)).toBe(3);
  });

  it('ignores rest days and days off the schedule', () => {
    const weekdays = habit({ scheduleDays: [1, 2, 3, 4, 5] });
    const logs = [
      log('2026-12-06', 'done'),
      log('2026-12-08', 'skipped'),
      log('2026-12-07', 'done'),
    ];
    expect(clearDays(weekdays, logs, TODAY, 7)).toBe(1);
  });
});

describe('costKept', () => {
  it('multiplies clear days by the cost of one slip', () => {
    const logs = [log('2026-12-08', 'done'), log('2026-12-07', 'done')];
    expect(costKept(habit(), logs, TODAY)).toEqual({ clearDays: 2, amount: 12, unit: '€' });
  });

  it('is null without a positive cost', () => {
    expect(costKept(habit({ costAmount: null }), [], TODAY)).toBeNull();
    expect(costKept(habit({ costAmount: 0 }), [], TODAY)).toBeNull();
  });
});

describe('slipNeeds', () => {
  it('counts the needs behind slips, most frequent first', () => {
    const logs = [
      log('2026-12-01', 'missed', 'Bored'),
      log('2026-12-02', 'missed', 'Stressed'),
      log('2026-12-03', 'missed', ' Bored '),
      log('2026-12-04', 'missed'),
      log('2026-12-05', 'done', 'Bored'),
      log('2026-12-06', 'missed', 'Tired', 'other'),
    ];
    expect(slipNeeds('h', logs)).toEqual([
      { need: 'Bored', count: 2 },
      { need: 'Stressed', count: 1 },
    ]);
  });
});
