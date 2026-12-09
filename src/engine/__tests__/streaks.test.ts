import { describe, expect, it } from '@jest/globals';

import { withAutoDone } from '../autoDone';
import { bestStreak, currentStreak } from '../streaks';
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
    activatedAt: '2026-12-01',
    ...over,
  };
}

const log = (date: string, value: Log['value'], habitId = 'h'): Log => ({ habitId, date, value });

describe('currentStreak', () => {
  it('is 0 with no history', () => {
    expect(currentStreak(habit({ activatedAt: null }), [], TODAY)).toBe(0);
    expect(currentStreak(habit(), [], TODAY)).toBe(0);
  });

  it('counts done and small-version days in a row, including today', () => {
    const logs = [log('2026-12-06', 'done'), log('2026-12-07', 'mini'), log(TODAY, 'done')];
    expect(currentStreak(habit(), logs, TODAY)).toBe(3);
  });

  it('is not broken by today being still open', () => {
    const logs = [log('2026-12-06', 'done'), log('2026-12-07', 'done')];
    expect(currentStreak(habit(), logs, TODAY)).toBe(2);
  });

  it('is broken by an empty or missed past day', () => {
    expect(currentStreak(habit(), [log('2026-12-05', 'done'), log('2026-12-07', 'done')], TODAY)).toBe(1);
    expect(
      currentStreak(habit(), [log('2026-12-06', 'done'), log('2026-12-07', 'missed')], TODAY),
    ).toBe(0);
  });

  it('passes over rest days and days off the schedule', () => {
    // Mon, Wed, Fri only. Dec 4 = Fri, Dec 7 = Mon; Dec 2 = Wed skipped (rest).
    const h = habit({ scheduleDays: [1, 3, 5] });
    const logs = [
      log('2026-11-30', 'done'),
      log('2026-12-02', 'skipped'),
      log('2026-12-04', 'done'),
      log('2026-12-07', 'done'),
    ];
    expect(currentStreak(h, logs, TODAY)).toBe(3);
    expect(currentStreak(h, logs, '2026-12-09')).toBe(3); // Wed still open
    expect(currentStreak(h, logs, '2026-12-10')).toBe(0); // Wed went by empty
  });

  it('counts days logged before activation', () => {
    const logs = [log('2026-11-29', 'done'), log('2026-11-30', 'done'), log('2026-12-01', 'done')];
    expect(currentStreak(habit({ activatedAt: '2026-12-01' }), logs, '2026-12-01')).toBe(3);
  });
});

describe('bestStreak', () => {
  it('finds the longest run', () => {
    const logs = [
      log('2026-12-01', 'done'),
      log('2026-12-02', 'done'),
      log('2026-12-03', 'done'),
      log('2026-12-04', 'missed'),
      log('2026-12-05', 'done'),
    ];
    expect(bestStreak(habit(), logs, TODAY)).toBe(3);
  });

  it('is 0 with nothing done', () => {
    expect(bestStreak(habit(), [], TODAY)).toBe(0);
  });
});

describe('withAutoDone', () => {
  it('leaves habits without autoDone alone', () => {
    const logs = [log('2026-12-02', 'done')];
    expect(withAutoDone([habit()], logs, TODAY)).toBe(logs);
  });

  it('fills every scheduled day through today with an auto done', () => {
    const out = withAutoDone([habit({ autoDone: true, activatedAt: '2026-12-06' })], [], TODAY);
    expect(out.map((l) => [l.date, l.value, l.auto])).toEqual([
      ['2026-12-06', 'done', true],
      ['2026-12-07', 'done', true],
      [TODAY, 'done', true],
    ]);
  });

  it('keeps what was logged, including not done', () => {
    const logs = [log('2026-12-07', 'missed')];
    const out = withAutoDone([habit({ autoDone: true, activatedAt: '2026-12-06' })], logs, TODAY);
    expect(out.filter((l) => l.date === '2026-12-07')).toEqual([log('2026-12-07', 'missed')]);
    expect(out).toHaveLength(3);
  });

  it('skips days off the schedule, and habits that are not active', () => {
    const weekdays = habit({ autoDone: true, activatedAt: '2026-12-05', scheduleDays: [1, 2] });
    expect(withAutoDone([weekdays], [], TODAY).map((l) => l.date)).toEqual(['2026-12-07', TODAY]);
    expect(withAutoDone([habit({ autoDone: true, state: 'paused' })], [], TODAY)).toEqual([]);
  });

  it('makes the streak run on its own', () => {
    const h = habit({ autoDone: true, activatedAt: '2026-12-04' });
    const logs = withAutoDone([h], [log('2026-12-05', 'missed')], TODAY);
    expect(currentStreak(h, logs, TODAY)).toBe(3);
  });
});
