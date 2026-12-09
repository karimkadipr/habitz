import { describe, expect, it } from '@jest/globals';

import { DEFAULT_HABIT_ICON, HABIT_ICON_KEYS, habitIcons, isHabitIcon } from '../habitIcons';

describe('habitIcons', () => {
  it('has a label and a symbol for both platforms', () => {
    for (const k of HABIT_ICON_KEYS) {
      expect(habitIcons[k].label).not.toBe('');
      expect(habitIcons[k].ios).not.toBe('');
      expect(habitIcons[k].material).toMatch(/^[a-z_]+$/);
    }
  });

  it('knows its own keys, and the default is one of them', () => {
    expect(isHabitIcon(DEFAULT_HABIT_ICON)).toBe(true);
    expect(isHabitIcon('book')).toBe(true);
    expect(isHabitIcon('rocket')).toBe(false);
    expect(isHabitIcon('constructor')).toBe(false);
  });
});
