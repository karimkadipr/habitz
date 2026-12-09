import { describe, expect, it } from '@jest/globals';

import { reviewHeadline, weekTally } from '../reviewCopy';

const GUILT = ['fail', 'lost', 'streak', 'broke', 'should have', 'only'];

describe('reviewHeadline', () => {
  it.each([
    [0, 0],
    [0, 10],
    [5, 10],
    [9, 10],
  ])('%i of %i has no guilt language', (showedUp, scheduled) => {
    const text = Object.values(reviewHeadline({ showedUp, scheduled })).join(' ').toLowerCase();
    for (const word of GUILT) expect(text).not.toContain(word);
  });

  it('calls 80% and up a strong week', () => {
    expect(reviewHeadline({ showedUp: 8, scheduled: 10 }).title).toBe('A strong week');
    expect(reviewHeadline({ showedUp: 7, scheduled: 10 }).title).toBe('You kept showing up');
  });
});

describe('weekTally', () => {
  const w = { habitId: 'h', scheduled: 6, showedUp: 4, mini: 1, missed: 2, marks: [] };
  it('counts days and small versions', () => {
    expect(weekTally(w)).toBe('4 of 6 days · 1 kept small');
    expect(weekTally({ ...w, mini: 0 })).toBe('4 of 6 days');
    expect(weekTally({ ...w, scheduled: 0 })).toBe('Nothing scheduled yet');
    expect(weekTally({ ...w, mini: 0 }, 'break')).toBe('Clear 4 of 6 days');
  });
});
