import { describe, expect, it } from '@jest/globals';

import { moveItem } from '@/engine/rules';
import type { HabitState } from '@/engine/types';

import { buildItems, readDrop } from '../sections';

const h = (id: string, state: HabitState, priority: number) => ({ id, state, priority });
const habits = [
  h('q1', 'queued', 3),
  h('a1', 'active', 1),
  h('a2', 'active', 2),
  h('p', 'paused', 4),
];
const keys = (items: { key: string }[]) => items.map((i) => i.key);

describe('buildItems', () => {
  it('lists active then queue under their headers, by priority, without paused', () => {
    expect(keys(buildItems(habits))).toEqual(['h-active', 'a1', 'a2', 'h-queued', 'q1']);
  });
});

describe('readDrop', () => {
  const items = buildItems(habits);

  it('reorders within a section', () => {
    const r = readDrop(moveItem(items, 2, 1), 3);
    expect(r).toEqual({
      ok: true,
      ordered: [
        { id: 'a2', state: 'active', previousState: 'active' },
        { id: 'a1', state: 'active', previousState: 'active' },
        { id: 'q1', state: 'queued', previousState: 'queued' },
      ],
    });
  });

  it('activates a habit dragged above the Queue header', () => {
    const r = readDrop(moveItem(items, 4, 3), 3);
    expect(r.ok && r.ordered.find((o) => o.id === 'q1')?.state).toBe('active');
  });

  it('queues a habit dragged below the Queue header', () => {
    const r = readDrop(moveItem(items, 1, 4), 3);
    expect(r.ok && r.ordered.at(-1)).toEqual({
      id: 'a1',
      state: 'queued',
      previousState: 'active',
    });
  });

  it('treats a drop above the Active header as active', () => {
    const r = readDrop(moveItem(items, 4, 0), 3);
    expect(r.ok && r.ordered[0]).toEqual({ id: 'q1', state: 'active', previousState: 'queued' });
  });

  it('refuses to activate past the slot limit', () => {
    expect(readDrop(moveItem(items, 4, 3), 2)).toEqual({ ok: false, reason: 'noSlot' });
  });

  it('still allows reordering when over the limit already (e.g. after lowering it)', () => {
    expect(readDrop(moveItem(items, 2, 1), 1).ok).toBe(true);
  });
});
