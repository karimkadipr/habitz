import { describe, expect, it } from '@jest/globals';

import type { Habit, Log } from '@/engine/types';

import { pendingWidgetChecks, WIDGET_ITEMS, widgetProps, widgetTimeline } from '../widgetData';

const TODAY = '2026-12-08'; // Tuesday

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'h',
  name: 'Read',
  priority: 1,
  state: 'active',
  scheduleDays: [0, 1, 2, 3, 4, 5, 6],
  activatedAt: '2026-11-01',
  ...over,
});

const log = (habitId: string, date = TODAY, value: Log['value'] = 'done'): Log => ({
  habitId,
  date,
  value,
});

const rows = (p: { items: { id: string; name: string; line: string; done: boolean }[] }) =>
  p.items.map(({ id, name, line, done }) => ({ id, name, line, done }));

describe('widgetProps', () => {
  it('lists open habits by priority with their cue, then the done ones, and counts done', () => {
    const habits = [
      habit({ id: 'a', name: 'Read', priority: 1, cue: 'coffee' }),
      habit({ id: 'b', name: 'Walk', priority: 2 }),
      habit({ id: 'c', name: 'Phone', priority: 3, kind: 'break' }),
      habit({ id: 'd', name: 'Stretch', priority: 4 }),
    ];
    const p = widgetProps(habits, [log('b')], TODAY, null);
    expect(rows(p)).toEqual([
      { id: 'a', name: 'Read', line: 'After coffee', done: false },
      { id: 'c', name: 'Phone', line: 'Stay clear today', done: false },
      { id: 'd', name: 'Stretch', line: '', done: false },
      { id: 'b', name: 'Walk', line: '', done: true },
    ]);
    expect(p).toMatchObject({ done: 1, total: 4, checked: [], date: TODAY });
    expect(p.dateLabel).toBe('Tue, Dec 8');
  });

  it('puts the focus habit first and leaves out rest days, queued and skipped habits', () => {
    const habits = [
      habit({ id: 'a', priority: 1 }),
      habit({ id: 'b', priority: 2 }),
      habit({ id: 'rest', priority: 3, scheduleDays: [0] }),
      habit({ id: 'q', priority: 4, state: 'queued' }),
      habit({ id: 's', priority: 5 }),
    ];
    const p = widgetProps(habits, [log('s', TODAY, 'skipped')], TODAY, 'b');
    expect(p.items.map((i) => i.id)).toEqual(['b', 'a']);
    expect(p.total).toBe(2);
  });

  it('leaves out habits answered as missed', () => {
    const habits = [habit({ id: 'a' }), habit({ id: 'b', priority: 2 })];
    const p = widgetProps(habits, [log('a', TODAY, 'missed')], TODAY, null);
    expect(p.items.map((i) => i.id)).toEqual(['b']);
  });

  it('gives each habit its colors, moss when it has none', () => {
    const habits = [
      { ...habit({ id: 'a' }), color: 'sky' as const },
      habit({ id: 'b', priority: 2 }),
    ];
    const [a, b] = widgetProps(habits, [], TODAY, null).items;
    expect(a.tint.light.fg).toBe('#3A6EA5');
    expect(b.tint.light.fg).toBe('#2F6F4F');
  });

  it(`shows at most ${WIDGET_ITEMS} habits`, () => {
    const ids = Array.from({ length: WIDGET_ITEMS + 2 }, (_, i) => `h${i}`);
    const habits = ids.map((id, i) => habit({ id, priority: i + 1 }));
    expect(widgetProps(habits, [], TODAY, null).items).toHaveLength(WIDGET_ITEMS);
  });
});

describe('widgetTimeline', () => {
  it('writes today and the next two days, ignoring today’s logs and focus for later days', () => {
    const habits = [habit({ id: 'a' }), habit({ id: 'b', priority: 2 })];
    const t = widgetTimeline(habits, [log('a')], TODAY, 'b');
    expect(t.map((e) => e.date)).toEqual([TODAY, '2026-12-09', '2026-12-10']);
    expect(t[0].items.map((i) => [i.id, i.done])).toEqual([
      ['b', false],
      ['a', true],
    ]);
    expect(t[1].items.map((i) => i.id)).toEqual(['a', 'b']);
    expect(t[1].done).toBe(0);
  });
});

describe('pendingWidgetChecks', () => {
  const habits = [habit({ id: 'a' }), habit({ id: 'b', priority: 2 })];

  it('returns ticks the app has not stored yet, once each', () => {
    const r = pendingWidgetChecks(
      [
        { date: TODAY, checked: ['a', 'a'] },
        { date: '2026-12-07', checked: ['b'] },
      ],
      habits,
      [],
      TODAY,
    );
    expect(r).toEqual([
      { habitId: 'a', date: TODAY },
      { habitId: 'b', date: '2026-12-07' },
    ]);
  });

  it('lets anything logged in the app win', () => {
    const r = pendingWidgetChecks(
      [{ date: TODAY, checked: ['a'] }],
      habits,
      [log('a', TODAY, 'missed')],
      TODAY,
    );
    expect(r).toEqual([]);
  });

  it('ignores future days, old days, unknown, inactive and unscheduled habits', () => {
    const more = [
      ...habits,
      habit({ id: 'p', state: 'paused' }),
      habit({ id: 'sun', scheduleDays: [0] }),
    ];
    const r = pendingWidgetChecks(
      [
        { date: '2026-12-09', checked: ['a'] },
        { date: '2026-12-01', checked: ['a'] },
        { date: TODAY, checked: ['gone', 'p', 'sun'] },
      ],
      more,
      [],
      TODAY,
    );
    expect(r).toEqual([]);
  });

  it('survives malformed entries read back from the widget', () => {
    const bad = [{ date: TODAY, checked: null }, {}] as unknown as {
      date: string;
      checked: string[];
    }[];
    expect(pendingWidgetChecks(bad, habits, [], TODAY)).toEqual([]);
  });
});
