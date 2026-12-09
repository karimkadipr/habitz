import { describe, expect, it } from '@jest/globals';

import type { Habit, Suggestion } from '@/engine/types';

import { suggestionCopy } from '../suggestionCopy';

const habit: Habit = {
  id: 'h',
  name: 'Reading',
  priority: 1,
  state: 'active',
  scheduleDays: [1, 2, 3],
};

const all: Suggestion[] = [
  { kind: 'recover', habitId: 'h' },
  { kind: 'unlock', habitId: 'h' },
  { kind: 'waitingForStart', habitId: 'h', startsOn: '2026-12-14' },
];

const breakHabit: Habit = {
  ...habit,
  name: 'Scrolling in bed',
  kind: 'break',
  environment: [
    { text: 'Charger in the kitchen', done: true },
    { text: 'Delete the app', done: false },
  ],
};

describe('suggestionCopy', () => {
  it.each(all)('$kind has no guilt or streak language', (s) => {
    for (const h of [habit, breakHabit]) {
      const text = Object.values(suggestionCopy(s, h)).join(' ').toLowerCase();
      for (const word of ['fail', 'lost', 'streak', 'broke', 'should have']) {
        expect(text).not.toContain(word);
      }
    }
  });

  it('never offers a break habit a small version', () => {
    for (const s of all) {
      const text = Object.values(suggestionCopy(s, breakHabit)).join(' ');
      expect(text).not.toContain('small version');
    }
  });

  it('suggests the next friction step that is not set up yet', () => {
    const c = suggestionCopy({ kind: 'recover', habitId: 'h' }, breakHabit);
    expect(c.message).toContain('Delete the app');
  });

  it('says a small version is enough when recovering', () => {
    const c = suggestionCopy(all[0], habit);
    expect(c.message).toContain('small version');
    expect(c.primary).toBe('Did a small version');
  });
});
