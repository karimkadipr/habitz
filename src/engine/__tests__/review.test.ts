import { describe, expect, it } from '@jest/globals';

import { reviewDay, reviewDue, weekReview } from '../review';
import type { Habit, Log } from '../types';

/** Tuesday. The week under review is Wed Dec 2 … Tue Dec 8. */
const TODAY = '2026-12-08';
const DAILY = [0, 1, 2, 3, 4, 5, 6];

function habit(id: string, over: Partial<Habit> = {}): Habit {
  return {
    id,
    name: id,
    priority: 1,
    state: 'active',
    scheduleDays: DAILY,
    activatedAt: '2026-11-01',
    ...over,
  };
}

/** Logs for the 7 days ending today, oldest first: d done, m mini, s skipped, . none. */
function week(habitId: string, pattern: string): Log[] {
  const days = ['02', '03', '04', '05', '06', '07', '08'];
  const value = { d: 'done', m: 'mini', s: 'skipped' } as const;
  return [...pattern].flatMap((c, i) =>
    c in value ? [{ habitId, date: `2026-12-${days[i]}`, value: value[c as 'd'] }] : [],
  );
}

describe('weekReview', () => {
  it('counts the 7 days ending today; today only once logged', () => {
    const r = weekReview([habit('a')], week('a', 'dmd.ds.'), TODAY);
    expect(r.start).toBe('2026-12-02');
    expect(r.habits[0]).toMatchObject({ scheduled: 5, showedUp: 4, mini: 1, missed: 1 });
    expect(r.habits[0].marks).toHaveLength(7);
  });

  it('ignores logs from before the week', () => {
    const old: Log = { habitId: 'a', date: '2026-12-01', value: 'done' };
    expect(weekReview([habit('a')], [old, ...week('a', 'ddddddd')], TODAY).habits[0]).toMatchObject(
      { scheduled: 7, showedUp: 7 },
    );
  });

  it('only counts scheduled days since activation', () => {
    const mwf = habit('a', { scheduleDays: [1, 3, 5], activatedAt: '2026-12-04' });
    // Fri 4, Mon 7 are scheduled and in range; Wed 2 is before activation.
    expect(weekReview([mwf], [], TODAY).habits[0]).toMatchObject({ scheduled: 2, missed: 2 });
  });

  it('lists slipped and steady habits by priority, active only', () => {
    const hs = [
      habit('b', { priority: 2 }),
      habit('a', { priority: 1 }),
      habit('c', { priority: 3 }),
      habit('q', { priority: 4, state: 'queued' }),
    ];
    const logs = [...week('a', 'ddddddd'), ...week('b', 'ddd.ddd'), ...week('c', '.......')];
    const r = weekReview(hs, logs, TODAY);
    expect(r.habits.map((w) => w.habitId)).toEqual(['a', 'b', 'c']);
    expect(r.slipped).toEqual(['b', 'c']);
    expect(r.steady).toEqual(['a']);
    expect(r).toMatchObject({ scheduled: 7 + 7 + 6, showedUp: 7 + 6 });
  });

  it('does not call a habit with nothing scheduled yet steady', () => {
    const fresh = habit('a', { activatedAt: TODAY });
    expect(weekReview([fresh], [], TODAY).steady).toEqual([]);
  });
});

describe('reviewDay / reviewDue', () => {
  it('finds the last Sunday on or before today', () => {
    expect(reviewDay('2026-12-06')).toBe('2026-12-06'); // Sunday
    expect(reviewDay(TODAY)).toBe('2026-12-06');
    expect(reviewDay('2026-12-12')).toBe('2026-12-06'); // Saturday
  });

  it('is due on Sunday and the two days after, until done', () => {
    expect(reviewDue('2026-12-06', null)).toBe(true);
    expect(reviewDue(TODAY, null)).toBe(true);
    expect(reviewDue(TODAY, '2026-11-29')).toBe(true);
    expect(reviewDue(TODAY, '2026-12-06')).toBe(false);
    expect(reviewDue(TODAY, '2026-12-07')).toBe(false);
  });

  it('is not due mid-week', () => {
    expect(reviewDue('2026-12-09', null)).toBe(false);
    expect(reviewDue('2026-12-12', null)).toBe(false);
  });
});
