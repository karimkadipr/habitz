import { describe, expect, it } from '@jest/globals';

import { parseBackup } from '../backup';

const habit = (over: Record<string, unknown> = {}) => ({
  id: 'h1',
  name: 'Read',
  priority: 1,
  state: 'active',
  scheduleDays: [1, 3, 5],
  createdAt: '2026-11-01',
  activatedAt: '2026-11-01',
  ...over,
});

const doc = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    app: 'keystone',
    version: 2,
    exportedAt: '2026-12-08T10:00:00.000Z',
    settings: { id: 1, maxActive: 3, onboarded: true },
    habits: [habit()],
    logs: [{ habitId: 'h1', date: '2026-12-07', value: 'done' }],
    ...over,
  });

const fail = (json: string) => {
  const r = parseBackup(json);
  if (r.ok) throw new Error('expected a failure');
  return r.error;
};

describe('parseBackup', () => {
  it('reads an export, filling columns added after it was made', () => {
    const r = parseBackup(doc());
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.habits[0]).toMatchObject({
      id: 'h1',
      kind: 'build',
      environment: [],
      anchorId: null,
      costAmount: null,
      icon: 'leaf',
      color: 'moss',
    });
    expect(r.backup.settings).toEqual({
      id: 1,
      maxActive: 3,
      onboarded: true,
      lastReviewOn: null,
      defaultReminderTime: null,
      appearance: 'system',
      checkInTime: '20:00',
      comebackNudges: true,
      language: null,
    });
    expect(r.backup.logs).toEqual([
      { habitId: 'h1', date: '2026-12-07', value: 'done', note: null },
    ]);
  });

  it('keeps a valid icon and color, and drops unknown ones', () => {
    const r = parseBackup(
      doc({
        habits: [
          habit({ icon: 'book', color: 'plum' }),
          habit({ id: 'h2', icon: 'rocket', color: 'neon' }),
        ],
      }),
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.habits.map((h) => [h.icon, h.color])).toEqual([
      ['book', 'plum'],
      ['leaf', 'moss'],
    ]);
  });

  it('still reads a version 1 export with levels, ignoring them', () => {
    const r = parseBackup(
      doc({
        version: 1,
        habits: [habit({ currentLevel: 2, levelSince: '2026-11-20' })],
        levels: [{ id: 'l1', habitId: 'h1', index: 0, title: 'Open the book' }],
        logs: [{ habitId: 'h1', date: '2026-12-07', value: 'done', level: 2 }],
      }),
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.habits[0]).not.toHaveProperty('currentLevel');
    expect(r.backup.habits[0]).not.toHaveProperty('levelSince');
    expect(r.backup).not.toHaveProperty('levels');
    expect(r.backup.logs).toEqual([
      { habitId: 'h1', date: '2026-12-07', value: 'done', note: null },
    ]);
  });

  it('refuses things that are not Keystone exports', () => {
    expect(fail('not json')).toMatch(/valid JSON/);
    expect(fail(JSON.stringify({ app: 'other' }))).toMatch(/Habitz export/);
    expect(fail(doc({ version: 99 }))).toMatch(/newer version/);
    expect(fail(doc({ logs: undefined }))).toMatch(/missing/);
  });

  it('names the broken record', () => {
    expect(fail(doc({ habits: [habit({ state: 'sleeping' })] }))).toBe(
      'Habit 1 has an unknown state.',
    );
    expect(fail(doc({ habits: [habit({ scheduleDays: [9] })] }))).toMatch(/schedule days/);
    expect(fail(doc({ logs: [{ habitId: 'h1', date: 'yesterday', value: 'done' }] }))).toBe(
      'Log 1 has an invalid date.',
    );
    expect(fail(doc({ habits: [habit(), habit()] }))).toMatch(/same id/);
  });

  it('drops orphans and duplicates instead of failing', () => {
    const r = parseBackup(
      doc({
        habits: [habit({ anchorId: 'gone' })],
        logs: [
          { habitId: 'h1', date: '2026-12-07', value: 'done' },
          { habitId: 'h1', date: '2026-12-07', value: 'mini' },
          { habitId: 'gone', date: '2026-12-07', value: 'done' },
        ],
      }),
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.habits[0].anchorId).toBeNull();
    expect(r.backup.logs).toHaveLength(1);
  });

  it('keeps break-mode fields and clamps settings', () => {
    const r = parseBackup(
      doc({
        habits: [
          habit({
            kind: 'break',
            environment: [{ text: 'Phone in the kitchen', done: true }, { nope: 1 }],
            costAmount: 6,
            costUnit: '€',
          }),
        ],
        settings: { maxActive: 40, onboarded: true, lastReviewOn: '2026-12-06' },
      }),
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.habits[0]).toMatchObject({
      kind: 'break',
      environment: [{ text: 'Phone in the kitchen', done: true }],
      costAmount: 6,
    });
    expect(r.backup.settings?.maxActive).toBe(5);
  });

  it('keeps a valid default reminder and appearance, drops broken ones', () => {
    const good = parseBackup(
      doc({ settings: { maxActive: 2, defaultReminderTime: '07:30', appearance: 'dark' } }),
    );
    if (!good.ok) throw new Error(good.error);
    expect(good.backup.settings).toMatchObject({
      defaultReminderTime: '07:30',
      appearance: 'dark',
    });

    const bad = parseBackup(
      doc({ settings: { maxActive: 2, defaultReminderTime: '25:99', appearance: 'neon' } }),
    );
    if (!bad.ok) throw new Error(bad.error);
    expect(bad.backup.settings).toMatchObject({ defaultReminderTime: null, appearance: 'system' });
  });

  it('keeps a valid health link and drops broken ones', () => {
    const r = parseBackup(
      doc({
        habits: [
          habit({ id: 'a', healthMetric: 'steps', healthGoal: 8000 }),
          habit({ id: 'b', healthMetric: 'steps', healthGoal: 0 }),
          habit({ id: 'c', healthMetric: 'heartbeats', healthGoal: 10 }),
          habit({ id: 'd', kind: 'break', healthMetric: 'steps', healthGoal: 8000 }),
        ],
      }),
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.habits.map((h) => [h.healthMetric, h.healthGoal])).toEqual([
      ['steps', 8000],
      [null, null],
      [null, null],
      [null, null],
    ]);
  });
});
