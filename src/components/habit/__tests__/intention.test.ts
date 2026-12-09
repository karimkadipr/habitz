import { describe, expect, it } from '@jest/globals';

import type { Habit } from '@/engine/types';

import { cueLine, intentionSteps } from '../intention';

function habit(id: string, over: Partial<Habit> = {}): Habit {
  return {
    id,
    name: id,
    priority: 1,
    state: 'active',
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    ...over,
  };
}

describe('intentionSteps', () => {
  it('is null without a cue, anchor or reward', () => {
    expect(intentionSteps(habit('Read'), [])).toBeNull();
    expect(intentionSteps(habit('Read', { cue: '  ' }), [])).toBeNull();
  });

  it('uses the active anchor habit before the free-text cue', () => {
    const meditate = habit('Meditate');
    const read = habit('Read', { anchorId: 'Meditate', cue: 'I pour my coffee', reward: 'tea' });
    expect(intentionSteps(read, [meditate, read])).toEqual({
      after: 'Meditate',
      action: 'Read',
      then: 'tea',
      stacked: true,
    });
  });

  it('falls back to the cue while the anchor is paused', () => {
    const meditate = habit('Meditate', { state: 'paused' });
    const read = habit('Read', { anchorId: 'Meditate', cue: 'I pour my coffee' });
    expect(intentionSteps(read, [meditate, read])).toMatchObject({
      after: 'I pour my coffee',
      stacked: false,
    });
  });

  it('works with only a reward', () => {
    expect(intentionSteps(habit('Read', { reward: 'tea' }), [])).toMatchObject({
      after: null,
      then: 'tea',
    });
  });
});

describe('cueLine', () => {
  it('reads "After …"', () => {
    expect(cueLine(habit('Read', { cue: 'lunch' }), [])).toBe('After lunch');
    expect(cueLine(habit('Read', { reward: 'tea' }), [])).toBeNull();
  });
});
