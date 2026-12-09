import { describe, expect, it } from '@jest/globals';

import { scheduleLabel } from '../scheduleLabel';

describe('scheduleLabel', () => {
  it('names the common schedules', () => {
    expect(scheduleLabel([0, 1, 2, 3, 4, 5, 6])).toBe('Every day');
    expect(scheduleLabel([5, 1, 2, 3, 4])).toBe('Weekdays');
    expect(scheduleLabel([6, 0])).toBe('Weekends');
  });

  it('lists other days from Monday, Sunday last', () => {
    expect(scheduleLabel([0, 5, 1, 3])).toBe('Mon · Wed · Fri · Sun');
  });
});
