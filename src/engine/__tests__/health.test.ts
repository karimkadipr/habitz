import { describe, expect, it } from '@jest/globals';

import {
  coveredMinutes,
  dayWindow,
  healthCheckOffs,
  healthGoalLabel,
  linkedMetrics,
  sleepWindow,
  validGoal,
} from '../health';
import type { Habit, Log } from '../types';

const TODAY = '2026-12-08'; // Tuesday

const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'walk',
  name: 'Walk',
  priority: 1,
  state: 'active',
  scheduleDays: [0, 1, 2, 3, 4, 5, 6],
  activatedAt: '2026-11-01',
  healthMetric: 'steps',
  healthGoal: 6000,
  ...over,
});

const ids = (hs: Habit[]) => hs.map((h) => h.id);

describe('healthCheckOffs', () => {
  it('checks off a linked habit once the total reaches the goal', () => {
    expect(ids(healthCheckOffs([habit()], [], TODAY, { steps: 6000 }))).toEqual(['walk']);
    expect(ids(healthCheckOffs([habit()], [], TODAY, { steps: 5999 }))).toEqual([]);
  });

  it('never marks anything when data is missing', () => {
    expect(healthCheckOffs([habit()], [], TODAY, {})).toEqual([]);
  });

  it('leaves days already logged in the app alone, whatever the value', () => {
    for (const value of ['done', 'mini', 'missed', 'skipped'] as Log['value'][]) {
      const logs: Log[] = [{ habitId: 'walk', date: TODAY, value }];
      expect(healthCheckOffs([habit()], logs, TODAY, { steps: 9000 })).toEqual([]);
    }
  });

  it('ignores yesterday’s log when deciding today', () => {
    const logs: Log[] = [{ habitId: 'walk', date: '2026-12-07', value: 'done' }];
    expect(ids(healthCheckOffs([habit()], logs, TODAY, { steps: 9000 }))).toEqual(['walk']);
  });

  it('skips rest days, inactive, break, unlinked and badly set habits', () => {
    const habits = [
      habit({ id: 'rest', scheduleDays: [0] }),
      habit({ id: 'queued', state: 'queued' }),
      habit({ id: 'paused', state: 'paused' }),
      habit({ id: 'break', kind: 'break' }),
      habit({ id: 'none', healthMetric: null }),
      habit({ id: 'nogoal', healthGoal: null }),
      habit({ id: 'silly', healthGoal: 5 }),
    ];
    expect(healthCheckOffs(habits, [], TODAY, { steps: 50000 })).toEqual([]);
  });

  it('matches each habit to its own metric', () => {
    const habits = [
      habit({ id: 'walk' }),
      habit({ id: 'sit', healthMetric: 'mindfulMinutes', healthGoal: 10 }),
      habit({ id: 'sleep', healthMetric: 'sleepHours', healthGoal: 7 }),
    ];
    const r = healthCheckOffs(habits, [], TODAY, {
      steps: 100,
      mindfulMinutes: 12,
      sleepHours: 7.5,
    });
    expect(ids(r)).toEqual(['sit', 'sleep']);
  });
});

describe('linkedMetrics', () => {
  it('lists each metric an active habit needs, once, in a fixed order', () => {
    const habits = [
      habit({ id: 'a', healthMetric: 'sleepHours' }),
      habit({ id: 'b' }),
      habit({ id: 'c' }),
      habit({ id: 'd', healthMetric: 'mindfulMinutes', state: 'paused' }),
    ];
    expect(linkedMetrics(habits)).toEqual(['steps', 'sleepHours']);
  });
});

describe('validGoal / healthGoalLabel', () => {
  it('keeps goals inside each metric’s range', () => {
    expect(validGoal('steps', 8000)).toBe(true);
    expect(validGoal('steps', 0)).toBe(false);
    expect(validGoal('sleepHours', 30)).toBe(false);
    expect(validGoal('sleepHours', Number.NaN)).toBe(false);
    expect(validGoal('mindfulMinutes', null)).toBe(false);
  });

  it('reads naturally', () => {
    expect(healthGoalLabel('steps', 8000)).toBe('8,000 steps');
    expect(healthGoalLabel('sleepHours', 7.5)).toBe('7.5 h of sleep');
  });
});

describe('coveredMinutes', () => {
  const m = 60000;
  it('counts overlapping intervals once and clips to the window', () => {
    const r = coveredMinutes(
      [
        { start: 0, end: 30 * m },
        { start: 10 * m, end: 40 * m }, // overlaps the first
        { start: 60 * m, end: 70 * m },
        { start: -20 * m, end: 5 * m }, // starts before the window
        { start: 90 * m, end: 200 * m }, // runs past it
        { start: 50 * m, end: 50 * m }, // empty
      ],
      0,
      100 * m,
    );
    expect(r).toBe(40 + 10 + 10);
  });

  it('is zero with nothing recorded', () => {
    expect(coveredMinutes([], 0, 1000)).toBe(0);
  });
});

describe('windows', () => {
  it('reads the day from midnight and sleep from 18:00 the evening before', () => {
    const now = new Date(2026, 11, 8, 9, 30);
    expect(new Date(dayWindow(now).start)).toEqual(new Date(2026, 11, 8, 0, 0));
    expect(new Date(sleepWindow(now).start)).toEqual(new Date(2026, 11, 7, 18, 0));
    expect(sleepWindow(now).end).toBe(now.getTime());
  });

  it('stops last night at 18:00 so tonight is not counted twice', () => {
    const late = new Date(2026, 11, 8, 23, 0);
    expect(new Date(sleepWindow(late).end)).toEqual(new Date(2026, 11, 8, 18, 0));
  });

  it('crosses month boundaries', () => {
    expect(new Date(sleepWindow(new Date(2026, 11, 1, 7)).start)).toEqual(
      new Date(2026, 10, 30, 18, 0),
    );
  });
});
