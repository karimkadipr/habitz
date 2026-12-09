import { describe, expect, it } from '@jest/globals';

import { darkColors, lightColors } from '../colors';
import { HABIT_COLOR_KEYS, habitColors, isHabitColor, nextFreeColor } from '../habitColors';

describe('habitColors', () => {
  it('gives every color its own light and dark shade', () => {
    for (const mode of ['light', 'dark'] as const) {
      const fgs = HABIT_COLOR_KEYS.map((k) => habitColors[k][mode].fg);
      expect(new Set(fgs).size).toBe(fgs.length);
    }
  });

  it('never borrows the missed, danger or focus colors', () => {
    const reserved = [lightColors, darkColors].flatMap((p) => [p.missed, p.danger, p.focus]);
    for (const k of HABIT_COLOR_KEYS) {
      expect(reserved).not.toContain(habitColors[k].light.fg);
      expect(reserved).not.toContain(habitColors[k].dark.fg);
    }
  });

  it('knows its own keys', () => {
    expect(isHabitColor('plum')).toBe(true);
    expect(isHabitColor('red')).toBe(false);
    expect(isHabitColor('toString')).toBe(false);
    expect(isHabitColor(3)).toBe(false);
  });
});

describe('nextFreeColor', () => {
  it('picks the first color nobody wears', () => {
    expect(nextFreeColor([])).toBe('moss');
    expect(nextFreeColor(['moss', 'sage'])).toBe('teal');
  });

  it('cycles once every color is taken', () => {
    expect(nextFreeColor(HABIT_COLOR_KEYS)).toBe(HABIT_COLOR_KEYS[0]);
  });
});
