import { describe, expect, it } from '@jest/globals';

import { type HabitRow, toHabits, toSettings } from '../mappers';

const row = (over: Partial<HabitRow> = {}): HabitRow => ({
  id: 'h1',
  name: 'Read',
  icon: 'book',
  color: 'sky',
  kind: 'build',
  why: null,
  autoDone: false,
  anchorId: null,
  cue: null,
  reward: null,
  environment: [],
  smallVersion: null,
  bundle: null,
  need: null,
  costAmount: null,
  costUnit: null,
  healthMetric: null,
  healthGoal: null,
  priority: 1,
  state: 'active',
  scheduleDays: [1, 3, 5],
  reminderTime: null,
  plannedStart: null,
  activatedAt: '2026-12-01',
  createdAt: '2026-12-01',
  ...over,
});

describe('toHabits', () => {
  it('keeps the icon and color', () => {
    const [h] = toHabits([row()]);
    expect(h.icon).toBe('book');
    expect(h.color).toBe('sky');
  });

  it('falls back to the default icon and color for unknown keys', () => {
    const [h] = toHabits([row({ icon: 'rocket-ship', color: 'neon' })]);
    expect(h.icon).toBe('leaf');
    expect(h.color).toBe('moss');
  });
});

describe('toSettings', () => {
  it('uses defaults before the settings row exists', () => {
    expect(toSettings(undefined)).toEqual({
      maxActive: 3,
      onboarded: false,
      lastReviewOn: null,
      defaultReminderTime: null,
      appearance: 'system',
      checkInTime: '20:00',
      comebackNudges: true,
      language: null,
    });
  });

  it('falls back to the system appearance for unknown values', () => {
    const row = {
      id: 1,
      maxActive: 2,
      onboarded: true,
      lastReviewOn: null,
      defaultReminderTime: '07:30',
      appearance: 'sepia',
      checkInTime: null,
      comebackNudges: false,
      language: 'xx',
    };
    expect(toSettings(row)).toMatchObject({
      appearance: 'system',
      defaultReminderTime: '07:30',
      language: null,
    });
  });
});
