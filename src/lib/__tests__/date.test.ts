import { describe, expect, it } from '@jest/globals';

import { fromDateKey, lastNDays, toDateKey } from '../date';

describe('date keys', () => {
  it('round-trips a local date', () => {
    expect(toDateKey(fromDateKey('2026-12-08'))).toBe('2026-12-08');
  });

  it('lists the last n days oldest first, across a month boundary', () => {
    expect(lastNDays('2026-12-02', 4)).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
    ]);
  });
});
