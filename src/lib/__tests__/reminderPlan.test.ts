import { describe, expect, it } from '@jest/globals';

import type { Habit } from '@/engine/types';

import { parseTime, planReminders, stackNudge } from '../reminderPlan';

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
