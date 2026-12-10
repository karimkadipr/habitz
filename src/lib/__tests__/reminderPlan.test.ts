import { describe, expect, it } from '@jest/globals';

import type { Habit } from '@/engine/types';

import {
  DAILY_CAP,
  parseTime,
  planCheckIns,
  planComebacks,
  planNotifications,
  planReminders,
  stackNudge,
} from '../reminderPlan';

const TODAY = '2026-12-08'; // Tuesday

const habit = (over: Partial<Habit & { reminderTime: string | null }> = {}) => ({
  id: 'h',
  name: 'Read',
  priority: 1,
  state: 'active' as const,
  scheduleDays: [0, 1, 2, 3, 4, 5, 6],
  activatedAt: '2026-11-01',
  reminderTime: '08:30',
  ...over,
});

const base = { logs: [], focusId: null, today: TODAY, nowMinutes: 7 * 60 };

describe('parseTime', () => {
  it('accepts HH:mm and H:mm, rejects nonsense', () => {
    expect(parseTime('08:30')).toEqual({ hour: 8, minute: 30 });
    expect(parseTime('7:05')).toEqual({ hour: 7, minute: 5 });
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('8.30')).toBeNull();
    expect(parseTime(null)).toBeNull();
  });
});

describe('planReminders', () => {
  it('schedules one reminder per scheduled day for the next week', () => {
    const r = planReminders({ ...base, habits: [habit()] });
    expect(r).toHaveLength(7);
    expect(r[0]).toMatchObject({
      date: TODAY,
      hour: 8,
      minute: 30,
      title: 'Read',
      body: 'A small step today.',
    });
  });

  it("uses the habit's why as the reminder text when it has one", () => {
    const r = planReminders({
      ...base,
      habits: [habit({ why: 'I want to be someone who reads.' })],
    });
    expect(r[0].body).toBe('I want to be someone who reads.');
  });

  it('skips rest days', () => {
    const r = planReminders({ ...base, habits: [habit({ scheduleDays: [1, 3, 5] })] });
    expect(r.map((x) => x.date)).toEqual(['2026-12-09', '2026-12-11', '2026-12-14']);
  });

  it('skips today when already logged or the time has passed', () => {
    const logged = planReminders({
      ...base,
      habits: [habit()],
      logs: [{ habitId: 'h', date: TODAY, value: 'done' }],
    });
    expect(logged[0].date).toBe('2026-12-09');
    const late = planReminders({ ...base, habits: [habit()], nowMinutes: 9 * 60 });
    expect(late[0].date).toBe('2026-12-09');
  });

  it('ignores habits without a reminder or not active', () => {
    const r = planReminders({
      ...base,
      habits: [habit({ reminderTime: null }), habit({ id: 'q', state: 'queued' })],
    });
    expect(r).toEqual([]);
  });

  it('uses the "don\'t miss twice" message for the focus habit, today only', () => {
    const r = planReminders({ ...base, habits: [habit()], focusId: 'h' });
    expect(r[0].title).toBe('Bring Read back today');
    expect(r[0].body).toContain('small version');
    expect(r[1].title).toBe('Read');
  });

  it('asks break habits to check in, and never mentions an easier version', () => {
    const scroll = habit({ kind: 'break', name: 'Scrolling' });
    const [focus, next] = planReminders({ ...base, habits: [scroll], focusId: 'h' });
    expect(focus.title).toBe('A fresh day for Scrolling');
    expect(focus.body).not.toContain('two-minute');
    expect(next.body).toBe('Check in: did you stay clear today?');
  });

  it('sorts by time and caps the total', () => {
    const r = planReminders({
      ...base,
      habits: [
        habit({ id: 'late', reminderTime: '20:00' }),
        habit({ id: 'early', reminderTime: '07:30' }),
      ],
      max: 3,
    });
    expect(r.map((x) => `${x.date} ${x.habitId}`)).toEqual([
      '2026-12-08 early',
      '2026-12-08 late',
      '2026-12-09 early',
    ]);
  });
});

describe('stackNudge', () => {
  it('names the anchor and the habit to do now', () => {
    expect(stackNudge(habit(), 'Coffee')).toEqual({
      title: 'After Coffee: Read',
      body: 'Now is a good moment.',
    });
  });
});

describe('planCheckIns', () => {
  const input = { ...base, checkInTime: '20:00', habits: [habit({ reminderTime: null })] };

  it('sends one evening note per day while habits are open', () => {
    const r = planCheckIns(input);
    expect(r).toHaveLength(7);
    expect(r[0]).toMatchObject({
      kind: 'checkIn',
      date: TODAY,
      hour: 20,
      title: 'Read is still open',
    });
  });

  it('names every open habit, and skips the ones already logged', () => {
    const habits = [
      habit({ id: 'a', name: 'Read' }),
      habit({ id: 'b', name: 'Walk' }),
      habit({ id: 'c', name: 'Stretch' }),
    ];
    const [all] = planCheckIns({ ...input, habits });
    expect(all).toMatchObject({
      title: '3 habits still open',
      body: 'Read, Walk and Stretch. A small version counts.',
    });

    const logs = [{ habitId: 'b', date: TODAY, value: 'done' as const }];
    const [today] = planCheckIns({ ...input, habits, logs });
    expect(today.body).toBe('Read and Stretch. A small version counts.');
  });

  it('stays quiet when everything is logged, the time has passed, or it is off', () => {
    const logs = [{ habitId: 'h', date: TODAY, value: 'done' as const }];
    expect(planCheckIns({ ...input, logs })[0].date).not.toBe(TODAY);
    expect(planCheckIns({ ...input, nowMinutes: 21 * 60 })[0].date).not.toBe(TODAY);
    expect(planCheckIns({ ...input, checkInTime: null })).toEqual([]);
  });

  it('leaves out done-by-default and inactive habits', () => {
    const habits = [habit({ autoDone: true }), habit({ id: 'q', state: 'queued' })];
    expect(planCheckIns({ ...input, habits })).toEqual([]);
  });
});

describe('planComebacks', () => {
  it('plans notes 3, 8 and 15 days out', () => {
    const r = planComebacks({ habits: [habit()], today: TODAY });
    expect(r.map((x) => x.date)).toEqual(['2026-12-11', '2026-12-16', '2026-12-23']);
    expect(r.every((x) => x.kind === 'comeback' && x.habitId === null)).toBe(true);
  });

  it('has nothing to say without an active habit', () => {
    expect(planComebacks({ habits: [habit({ state: 'queued' })], today: TODAY })).toEqual([]);
  });
});

describe('planNotifications', () => {
  const input = { ...base, checkInTime: '20:00', comebackNudges: true };

  it('combines reminders, check-ins and comebacks in time order', () => {
    const r = planNotifications({ ...input, habits: [habit()] });
    expect(r.filter((x) => x.kind === 'reminder')).toHaveLength(7);
    expect(r.filter((x) => x.kind === 'checkIn')).toHaveLength(7);
    expect(r.filter((x) => x.kind === 'comeback')).toHaveLength(3);
    const stamps = r.map((x) => `${x.date} ${x.hour}:${x.minute}`);
    expect([...stamps].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))).toEqual(stamps);
  });

  it('never drops a habit reminder, but skips extras once a day is full', () => {
    const habits = Array.from({ length: DAILY_CAP }, (_, i) =>
      habit({ id: `h${i}`, name: `H${i}` }),
    );
    const r = planNotifications({ ...input, habits }).filter((x) => x.date === TODAY);
    expect(r).toHaveLength(DAILY_CAP);
    expect(r.every((x) => x.kind === 'reminder')).toBe(true);
  });

  it('keeps room for comebacks under the pending limit', () => {
    const habits = Array.from({ length: 12 }, (_, i) => habit({ id: `h${i}` }));
    const r = planNotifications({ ...input, habits, max: 20 });
    expect(r).toHaveLength(20);
    expect(r.filter((x) => x.kind === 'comeback')).toHaveLength(3);
  });

  it('can turn comebacks off', () => {
    const r = planNotifications({ ...input, comebackNudges: false, habits: [habit()] });
    expect(r.some((x) => x.kind === 'comeback')).toBe(false);
  });
});
