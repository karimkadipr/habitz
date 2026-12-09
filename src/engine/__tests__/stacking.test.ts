import { describe, expect, it } from '@jest/globals';

import { activeAnchor, anchorOptions, stackOrder, upNext, wouldCycle } from '../stacking';
import type { Habit, Log } from '../types';

/** Tuesday. */
const TODAY = '2026-12-08';
const DAILY = [0, 1, 2, 3, 4, 5, 6];

function habit(id: string, over: Partial<Habit> = {}): Habit {
  return {
    id,
    name: id,
    priority: 1,
    state: 'active',
    scheduleDays: DAILY,
    activatedAt: '2026-12-01',
    ...over,
  };
}

const log = (habitId: string, value: Log['value'], date = TODAY): Log => ({
  habitId,
  date,
  value,
});

const ids = (hs: Habit[]) => hs.map((h) => h.id);

describe('activeAnchor', () => {
  it('returns the anchor while it is active', () => {
    const coffee = habit('coffee');
    expect(activeAnchor(habit('read', { anchorId: 'coffee' }), [coffee])).toBe(coffee);
  });

  it('ignores paused, archived, missing and self anchors', () => {
    const hs = [habit('p', { state: 'paused' }), habit('a', { state: 'archived' })];
    expect(activeAnchor(habit('x', { anchorId: 'p' }), hs)).toBeNull();
    expect(activeAnchor(habit('x', { anchorId: 'a' }), hs)).toBeNull();
    expect(activeAnchor(habit('x', { anchorId: 'gone' }), hs)).toBeNull();
    const self = habit('x', { anchorId: 'x' });
    expect(activeAnchor(self, [self])).toBeNull();
  });
});

describe('break habits', () => {
  it('neither anchor nor stack', () => {
    const scroll = habit('scroll', { kind: 'break' });
    const read = habit('read', { anchorId: 'scroll' });
    expect(activeAnchor(read, [scroll, read])).toBeNull();
    const coffee = habit('coffee');
    expect(activeAnchor(habit('x', { kind: 'break', anchorId: 'coffee' }), [coffee])).toBeNull();
    expect(ids(anchorOptions('read', [scroll, read, coffee]))).toEqual(['coffee']);
  });
});

describe('wouldCycle', () => {
  const hs = [habit('a'), habit('b', { anchorId: 'a' }), habit('c', { anchorId: 'b' })];

  it('spots direct and indirect loops', () => {
    expect(wouldCycle('a', 'b', hs)).toBe(true);
    expect(wouldCycle('a', 'c', hs)).toBe(true);
    expect(wouldCycle('a', 'a', hs)).toBe(true);
  });

  it('allows chains', () => {
    expect(wouldCycle('c', 'a', hs)).toBe(false);
    expect(wouldCycle('d', 'c', [...hs, habit('d')])).toBe(false);
  });

  it('terminates on a loop that does not involve the habit', () => {
    const loop = [habit('x', { anchorId: 'y' }), habit('y', { anchorId: 'x' })];
    expect(wouldCycle('z', 'x', loop)).toBe(false);
  });
});

describe('anchorOptions', () => {
  it('offers every other non-archived habit that does not loop, by priority', () => {
    const hs = [
      habit('b', { priority: 2, anchorId: 'a' }),
      habit('a', { priority: 1 }),
      habit('q', { priority: 3, state: 'queued' }),
      habit('z', { priority: 0, state: 'archived' }),
    ];
    expect(ids(anchorOptions('a', hs))).toEqual(['q']);
    expect(ids(anchorOptions('b', hs))).toEqual(['a', 'q']);
  });

  it('offers everything for a habit not created yet', () => {
    expect(ids(anchorOptions(null, [habit('b', { priority: 2 }), habit('a')]))).toEqual(['a', 'b']);
  });
});

describe('stackOrder', () => {
  it('moves each stacked habit straight after its anchor, chains included', () => {
    const list = [
      habit('a'),
      habit('c', { anchorId: 'b' }),
      habit('x'),
      habit('b', { anchorId: 'a' }),
    ];
    expect(ids(stackOrder(list))).toEqual(['a', 'b', 'c', 'x']);
  });

  it('keeps habits whose anchor is not listed in place', () => {
    const list = [habit('a'), habit('b', { anchorId: 'elsewhere' }), habit('c')];
    expect(ids(stackOrder(list))).toEqual(['a', 'b', 'c']);
  });

  it('never drops habits caught in a loop', () => {
    const list = [habit('x', { anchorId: 'y' }), habit('y', { anchorId: 'x' })];
    expect(ids(stackOrder(list)).sort()).toEqual(['x', 'y']);
  });
});

describe('upNext', () => {
  const coffee = habit('coffee', { priority: 1 });
  const read = habit('read', { priority: 2, anchorId: 'coffee' });

  it('is empty until the anchor is checked off', () => {
    expect(upNext([coffee, read], [], TODAY)).toEqual([]);
    expect(upNext([coffee, read], [log('coffee', 'skipped')], TODAY)).toEqual([]);
  });

  it('lists the stacked habit once the anchor is done or done easier', () => {
    expect(ids(upNext([coffee, read], [log('coffee', 'done')], TODAY))).toEqual(['read']);
    expect(ids(upNext([coffee, read], [log('coffee', 'mini')], TODAY))).toEqual(['read']);
  });

  it('only counts today', () => {
    expect(upNext([coffee, read], [log('coffee', 'done', '2026-12-07')], TODAY)).toEqual([]);
  });

  it('drops it once it is logged, or when it is not scheduled or active', () => {
    const done = [log('coffee', 'done'), log('read', 'mini')];
    expect(upNext([coffee, read], done, TODAY)).toEqual([]);
    const restDay = { ...read, scheduleDays: [1] }; // Mondays only
    expect(upNext([coffee, restDay], [log('coffee', 'done')], TODAY)).toEqual([]);
    const queued = { ...read, state: 'queued' as const };
    expect(upNext([coffee, queued], [log('coffee', 'done')], TODAY)).toEqual([]);
  });
});
