import { describe, expect, it } from '@jest/globals';

import { lastNDays } from '@/lib/date';

import {
  consistency,
  dayMarks,
  evaluate,
  isAtRisk,
  isStable,
  missedDays,
  moveItem,
  reprioritize,
  scheduledHistory,
  sectionOrder,
  suggestionKey,
  votes,
} from '../rules';
import type { DateKey, Habit, Log } from '../types';

/** Tuesday. */
const TODAY = '2026-12-08';
const DAILY = [0, 1, 2, 3, 4, 5, 6];
const MWF = [1, 3, 5];

function habit(over: Partial<Habit> = {}): Habit {
  return {
    id: 'h1',
    name: 'Read',
    priority: 1,
    state: 'active',
    scheduleDays: DAILY,
    activatedAt: '2026-10-01',
    ...over,
  };
}

/**
 * One char per calendar day, the last char is `end`.
 * d = done · m = mini · x = missed · s = skipped · . = no log
 */
function logs(pattern: string, end: DateKey = TODAY, habitId = 'h1'): Log[] {
  const days = lastNDays(end, pattern.length);
  const map = { d: 'done', m: 'mini', x: 'missed', s: 'skipped' } as const;
  return [...pattern].flatMap((c, i) =>
    c === '.' ? [] : [{ habitId, date: days[i], value: map[c as keyof typeof map] }],
  );
}

const done = (n: number) => 'd'.repeat(n);

describe('scheduledHistory', () => {
  it('is empty for a habit that was never activated', () => {
    expect(scheduledHistory(habit({ activatedAt: null }), [], TODAY)).toEqual([]);
  });

  it('starts at activatedAt and counts unlogged past scheduled days as missed', () => {
    const h = habit({ activatedAt: '2026-12-05' });
    expect(scheduledHistory(h, logs('d..', '2026-12-07'), TODAY)).toEqual([
      { date: '2026-12-05', value: 'done' },
      { date: '2026-12-06', value: 'missed' },
      { date: '2026-12-07', value: 'missed' },
    ]);
  });

  it('leaves today out until it is logged', () => {
    const h = habit({ activatedAt: '2026-12-07' });
    expect(scheduledHistory(h, logs('d.'), TODAY)).toEqual([{ date: '2026-12-07', value: 'done' }]);
    expect(scheduledHistory(h, logs('dm'), TODAY)).toEqual([
      { date: '2026-12-07', value: 'done' },
      { date: '2026-12-08', value: 'mini' },
    ]);
  });

  it('drops skipped days and non-scheduled days, even when logged', () => {
    // Mon 30 Nov .. Tue 8 Dec, schedule Mon/Wed/Fri.
    const h = habit({ scheduleDays: MWF, activatedAt: '2026-11-30' });
    //            M  T  W  T  F  S  S  M  T
    const l = logs('d' + 'd' + 's' + '.' + '.' + 'd' + '.' + 'd' + '.');
    expect(scheduledHistory(h, l, TODAY)).toEqual([
      { date: '2026-11-30', value: 'done' },
      { date: '2026-12-04', value: 'missed' },
      { date: '2026-12-07', value: 'done' },
    ]);
  });

  it('crosses month boundaries', () => {
    const h = habit({ activatedAt: '2026-11-29' });
    const entries = scheduledHistory(h, logs('dddd', '2026-12-02'), '2026-12-03');
    expect(entries.map((e) => e.date)).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
    ]);
  });

  it('ignores logs that belong to other habits', () => {
    const h = habit({ activatedAt: '2026-12-07' });
    expect(scheduledHistory(h, logs('dd', TODAY, 'other'), TODAY)).toEqual([
      { date: '2026-12-07', value: 'missed' },
    ]);
  });
});

describe('missedDays', () => {
  it('lists the scheduled past days with no log (computed, never stored)', () => {
    const h = habit({ activatedAt: '2026-12-04' });
    expect(missedDays(h, logs('d.s..', '2026-12-08'), TODAY)).toEqual(['2026-12-05', '2026-12-07']);
  });
});

describe('consistency', () => {
  const e = (s: string) =>
    [...s].map((c, i) => ({
      date: `2026-12-${String(i + 1).padStart(2, '0')}`,
      value: c === 'd' ? 'done' : c === 'm' ? 'mini' : 'missed',
    })) as ReturnType<typeof scheduledHistory>;

  it('counts done and mini over the last n scheduled days', () => {
    expect(consistency(e('xxxxddmdx'), 5)).toBeCloseTo(0.8);
  });

  it('uses whatever is there when there is less than the window', () => {
    expect(consistency(e('dddx'), 21)).toBe(0.75);
  });

  it('is null with no data, or below the minimum sample', () => {
    expect(consistency([], 21)).toBeNull();
    expect(consistency(e('dd'), 14, 5)).toBeNull();
  });
});

describe('isStable', () => {
  it('is never stable before 21 days active, even when perfect', () => {
    const h = habit({ activatedAt: '2026-11-18' }); // 20 days
    expect(isStable(h, scheduledHistory(h, logs(done(21)), TODAY), TODAY)).toBe(false);
  });

  it('is stable after 21 days at 100%', () => {
    const h = habit({ activatedAt: '2026-11-17' }); // 21 days
    expect(isStable(h, scheduledHistory(h, logs(done(22)), TODAY), TODAY)).toBe(true);
  });

  it('accepts 80% or more with no double miss', () => {
    const h = habit();
    // last 21 scheduled days (today included): 4 single misses, 17 done.
    const l = logs(done(30) + 'ddxdddxddddxddddxddddd'.slice(1));
    const entries = scheduledHistory(h, l, TODAY);
    expect(consistency(entries, 21)).toBeCloseTo(17 / 21);
    expect(isStable(h, entries, TODAY)).toBe(true);
  });

  it('rejects below 80%', () => {
    const h = habit();
    const l = logs(done(30) + 'dxdxdxdxdxddddddddddd');
    expect(isStable(h, scheduledHistory(h, l, TODAY), TODAY)).toBe(false);
  });

  it('rejects two misses in a row in the last 14 scheduled days', () => {
    const h = habit();
    const l = logs(done(40) + 'xx' + done(10));
    expect(isStable(h, scheduledHistory(h, l, TODAY), TODAY)).toBe(false);
  });

  it('treats misses across a rest day as in a row', () => {
    const h = habit({ scheduleDays: MWF });
    // ... Mon 30 Nov missed, Wed 2 Dec missed, everything else on schedule done.
    const l = logs(done(60), '2026-11-29').concat(logs('x.x.dd.dd'));
    expect(isStable(h, scheduledHistory(h, l, TODAY), TODAY)).toBe(false);
  });

  it('treats misses across a skipped day as in a row', () => {
    const h = habit();
    const l = logs(done(40) + 'xsx' + done(8));
    expect(isStable(h, scheduledHistory(h, l, TODAY), TODAY)).toBe(false);
  });

  it('forgives a double miss older than the 14-day window', () => {
    const h = habit();
    const l = logs(done(40) + 'xx' + done(18));
    expect(isStable(h, scheduledHistory(h, l, TODAY), TODAY)).toBe(true);
  });
});

describe('isAtRisk', () => {
  it('is at risk when the last scheduled day was missed (never miss twice)', () => {
    const h = habit();
    expect(isAtRisk(scheduledHistory(h, logs(done(30) + 'x.'), TODAY))).toBe(true);
  });

  it('is not at risk while today is still open and yesterday was done', () => {
    const h = habit();
    expect(isAtRisk(scheduledHistory(h, logs(done(30) + '.'), TODAY))).toBe(false);
  });

  it('clears as soon as today is done after a miss', () => {
    const h = habit();
    expect(isAtRisk(scheduledHistory(h, logs(done(30) + 'xd'), TODAY))).toBe(false);
  });

  it('counts the easier version as a recovery', () => {
    const h = habit();
    expect(isAtRisk(scheduledHistory(h, logs(done(30) + 'xm'), TODAY))).toBe(false);
  });

  it('is at risk when 14-day consistency is under 60%, even if the last day was done', () => {
    const h = habit();
    // last 14 scheduled days: 7 done, 7 missed, ending on a done day
    const l = logs(done(30) + 'xdxdxdxxdxdxdd');
    const entries = scheduledHistory(h, l, TODAY);
    expect(consistency(entries, 14)).toBeLessThan(0.6);
    expect(isAtRisk(entries)).toBe(true);
  });

  it('does not judge a brand-new habit on a tiny sample', () => {
    // Day 1 missed, day 2 done: 50%, but two days is not enough to judge a trend.
    const h = habit({ activatedAt: '2026-12-07' });
    const entries = scheduledHistory(h, logs('xd'), TODAY);
    expect(consistency(entries, 14)).toBe(0.5);
    expect(isAtRisk(entries)).toBe(false);
  });

  it('is not at risk on an unscheduled day after a done day', () => {
    const h = habit({ scheduleDays: MWF });
    // Mon 7 Dec done, today Tue is not scheduled.
    expect(isAtRisk(scheduledHistory(h, logs(done(60) + '.'), TODAY))).toBe(false);
  });

  it('is not at risk with no history', () => {
    expect(isAtRisk([])).toBe(false);
  });
});

describe('evaluate: focus', () => {
  const a = habit({ id: 'a', priority: 1 });
  const b = habit({ id: 'b', priority: 2 });
  const c = habit({ id: 'c', priority: 3 });

  it('picks the highest-priority habit at risk', () => {
    const l = [
      ...logs(done(70), TODAY, 'a'),
      ...logs(done(69) + 'x', TODAY, 'b'),
      ...logs(done(69) + 'x', TODAY, 'c'),
    ];
    const r = evaluate({ habits: [c, b, a], logs: l, today: TODAY, maxActive: 3 });
    expect(r.focusId).toBe('b');
    expect(r.statuses.c.atRisk).toBe(true);
  });

  it('M3: missing #1 makes it the focus; doing it today clears the focus', () => {
    const others = logs(done(70), TODAY, 'b');
    const missedYesterday = [...logs(done(68) + 'x.', TODAY, 'a'), ...others];
    expect(
      evaluate({ habits: [a, b], logs: missedYesterday, today: TODAY, maxActive: 3 }).focusId,
    ).toBe('a');
    const doneToday = [...logs(done(68) + 'xd', TODAY, 'a'), ...others];
    expect(
      evaluate({ habits: [a, b], logs: doneToday, today: TODAY, maxActive: 3 }).focusId,
    ).toBeNull();
  });

  it('has no focus when nothing is at risk', () => {
    const l = [...logs(done(70), TODAY, 'a'), ...logs(done(70), TODAY, 'b')];
    expect(evaluate({ habits: [a, b], logs: l, today: TODAY, maxActive: 3 }).focusId).toBeNull();
  });

  it('ignores queued and paused habits', () => {
    const q = habit({ id: 'q', priority: 1, state: 'queued' });
    const p = habit({ id: 'p', priority: 2, state: 'paused' });
    const r = evaluate({
      habits: [q, p, b],
      logs: logs(done(70), TODAY, 'b'),
      today: TODAY,
      maxActive: 3,
    });
    expect(r.focusId).toBeNull();
    expect(r.statuses.q).toBeUndefined();
  });

  it('suggests recovering the focus habit first', () => {
    const l = [...logs(done(69) + 'x', TODAY, 'a')];
    const r = evaluate({ habits: [a], logs: l, today: TODAY, maxActive: 3 });
    expect(r.suggestions[0]).toEqual({ kind: 'recover', habitId: 'a' });
  });
});

describe('evaluate: unlock', () => {
  const a = habit({ id: 'a', priority: 1 });
  const q2 = habit({ id: 'q2', priority: 3, state: 'queued', activatedAt: null });
  const q1 = habit({ id: 'q1', priority: 2, state: 'queued', activatedAt: null });
  const stableLogs = logs(done(70), TODAY, 'a');

  it('suggests the top of the queue when everything active is stable and a slot is free', () => {
    const r = evaluate({ habits: [a, q2, q1], logs: stableLogs, today: TODAY, maxActive: 2 });
    expect(r.suggestions).toContainEqual({ kind: 'unlock', habitId: 'q1' });
  });

  it('waits when all slots are taken', () => {
    const r = evaluate({ habits: [a, q1], logs: stableLogs, today: TODAY, maxActive: 1 });
    expect(r.suggestions.find((s) => s.kind === 'unlock')).toBeUndefined();
  });

  it('waits while an active habit is not stable yet', () => {
    const young = habit({ id: 'a', activatedAt: '2026-11-30' });
    const r = evaluate({ habits: [young, q1], logs: stableLogs, today: TODAY, maxActive: 3 });
    expect(r.suggestions).toEqual([]);
  });

  it('waits while something is at risk', () => {
    const l = logs(done(69) + 'x', TODAY, 'a');
    const r = evaluate({ habits: [a, q1], logs: l, today: TODAY, maxActive: 3 });
    expect(r.suggestions.map((s) => s.kind)).toEqual(['recover']);
  });

  it('says "starts on …" when the next habit has a planned start in the future', () => {
    const later = { ...q1, plannedStart: '2026-12-14' };
    const r = evaluate({ habits: [a, later], logs: stableLogs, today: TODAY, maxActive: 3 });
    expect(r.suggestions).toContainEqual({
      kind: 'waitingForStart',
      habitId: 'q1',
      startsOn: '2026-12-14',
    });
  });

  it('unlocks once the planned start date arrives', () => {
    const now = { ...q1, plannedStart: TODAY };
    const r = evaluate({ habits: [a, now], logs: stableLogs, today: TODAY, maxActive: 3 });
    expect(r.suggestions).toContainEqual({ kind: 'unlock', habitId: 'q1' });
  });

  it('unlocks straight away when nothing is active yet', () => {
    const r = evaluate({ habits: [q1], logs: [], today: TODAY, maxActive: 3 });
    expect(r.suggestions).toEqual([{ kind: 'unlock', habitId: 'q1' }]);
  });

  it('suggests nothing when the queue is empty', () => {
    const r = evaluate({ habits: [a], logs: stableLogs, today: TODAY, maxActive: 3 });
    expect(r.suggestions.find((s) => s.kind === 'unlock')).toBeUndefined();
  });
});

describe('evaluate: no levels', () => {
  it('has nothing to suggest for a steady habit with an empty queue', () => {
    const r = evaluate({ habits: [habit()], logs: logs(done(70)), today: TODAY, maxActive: 1 });
    expect(r.suggestions).toEqual([]);
  });

  it('only offers to bring back the slipped habit while one needs it', () => {
    const a = habit({ id: 'a', priority: 1 });
    const b = habit({ id: 'b', priority: 2 });
    const l = [...logs(done(69) + 'x', TODAY, 'a'), ...logs(done(70), TODAY, 'b')];
    const r = evaluate({ habits: [a, b], logs: l, today: TODAY, maxActive: 2 });
    expect(r.suggestions).toEqual([{ kind: 'recover', habitId: 'a' }]);
  });
});

describe('evaluate: dismissals', () => {
  it('hides a suggestion dismissed today', () => {
    const q = habit({ id: 'q', state: 'queued', activatedAt: null });
    const dismissed = new Set([suggestionKey({ kind: 'unlock', habitId: 'q' })]);
    const r = evaluate({ habits: [q], logs: [], today: TODAY, maxActive: 3, dismissed });
    expect(r.suggestions).toEqual([]);
  });

  it('keeps the focus even when the recover sheet was dismissed', () => {
    const a = habit({ id: 'a' });
    const dismissed = new Set([suggestionKey({ kind: 'recover', habitId: 'a' })]);
    const l = logs(done(69) + 'x', TODAY, 'a');
    const r = evaluate({ habits: [a], logs: l, today: TODAY, maxActive: 1, dismissed });
    expect(r.focusId).toBe('a');
    expect(r.suggestions).toEqual([]);
  });
});

describe('votes', () => {
  it('counts every done and mini day for the habit, all time', () => {
    const l = [...logs('ddmxs.d'), ...logs('ddd', TODAY, 'other')];
    expect(votes('h1', l)).toBe(4);
  });

  it('is zero for a new habit', () => {
    expect(votes('h1', [])).toBe(0);
  });
});

describe('priority', () => {
  it('rewrites priorities as 1..n in the given order', () => {
    expect(reprioritize(['c', 'a', 'b'])).toEqual([
      { id: 'c', priority: 1 },
      { id: 'a', priority: 2 },
      { id: 'b', priority: 3 },
    ]);
  });

  it('orders active, then queue, then paused, and drops archived', () => {
    const h = (id: string, state: Habit['state'], priority: number) => ({ id, state, priority });
    expect(
      sectionOrder([
        h('q', 'queued', 2),
        h('x', 'archived', 0),
        h('p', 'paused', 1),
        h('a2', 'active', 9),
        h('a1', 'active', 4),
        h('q0', 'queued', 1),
      ]),
    ).toEqual(['a1', 'a2', 'q0', 'q', 'p']);
  });

  it('moves an item without mutating the input', () => {
    const list = ['a', 'b', 'c', 'd'];
    expect(moveItem(list, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(moveItem(list, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(list).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('dayMarks', () => {
  it('maps the last n days for the DotStrip', () => {
    const h = habit({ scheduleDays: MWF, activatedAt: '2026-11-30' });
    // Wed 2 .. Tue 8: W done, T rest, F missed (no log), S rest, S rest, M mini, T unscheduled
    expect(dayMarks(h, logs('d....m.'), TODAY, 7)).toEqual([
      'done',
      'rest',
      'missed',
      'rest',
      'rest',
      'mini',
      'rest',
    ]);
  });

  it('shows today as pending until logged, skipped days as rest, and days before activation as rest', () => {
    const h = habit({ activatedAt: '2026-12-06' });
    expect(dayMarks(h, logs('s.'), TODAY, 4)).toEqual(['rest', 'missed', 'rest', 'future']);
    expect(dayMarks(h, logs('.d'), TODAY, 2)).toEqual(['missed', 'done']);
  });
});
