import { describe, expect, it } from '@jest/globals';

import type { Habit, Log } from '@/engine/types';

import { nextOnTap, todayRows } from '../today';

const TODAY = '2026-12-08'; // Tuesday

const habit = (id: string, priority: number, over: Partial<Habit> = {}): Habit => ({
  id,
  name: id,
  priority,
  state: 'active',
  scheduleDays: [0, 1, 2, 3, 4, 5, 6],
  activatedAt: '2026-12-01',
  ...over,
});
const log = (habitId: string, value: Log['value'], date = TODAY): Log => ({
  habitId,
  date,
  value,
});

describe('nextOnTap', () => {
  it('checks off anything that is not done, and undoes done or mini', () => {
    expect(nextOnTap('open')).toBe('done');
    expect(nextOnTap('skipped')).toBe('done');
    expect(nextOnTap('missed')).toBe('done');
    expect(nextOnTap('done')).toBeNull();
    expect(nextOnTap('mini')).toBeNull();
  });
});

describe('todayRows', () => {
  it('lists today’s active habits by priority and counts done + mini', () => {
    const habits = [
      habit('b', 2),
      habit('a', 1),
      habit('c', 3),
      habit('q', 4, { state: 'queued' }),
    ];
    const r = todayRows(
      habits,
      [log('a', 'done'), log('c', 'mini'), log('b', 'done', '2026-12-07')],
      TODAY,
    );
    expect(r.scheduled.map((h) => h.id)).toEqual(['a', 'b', 'c']);
    expect([r.done, r.total]).toEqual([2, 3]);
  });

  it('puts habits not scheduled today in the rest list', () => {
    const r = todayRows([habit('a', 1), habit('mwf', 2, { scheduleDays: [1, 3, 5] })], [], TODAY);
    expect(r.scheduled.map((h) => h.id)).toEqual(['a']);
    expect(r.rest.map((h) => h.id)).toEqual(['mwf']);
  });

  it('leaves a skipped habit out of "x of y"', () => {
    const r = todayRows([habit('a', 1), habit('b', 2)], [log('b', 'skipped')], TODAY);
    expect([r.done, r.total]).toEqual([0, 1]);
  });
});
