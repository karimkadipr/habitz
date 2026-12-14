import { describe, expect, it } from '@jest/globals';

import type { Log } from '@/engine/types';

import { commonNeeds, needOptions } from '../slipNeeds';

const slip = (date: string, note: string): Log => ({
  habitId: 'h',
  date,
  value: 'missed',
  note,
});

describe('needOptions', () => {
  it('offers the common needs when nothing was noted yet', () => {
    expect(needOptions('h', [])).toEqual(commonNeeds());
  });

  it('puts your own needs first, without duplicates, capped', () => {
    const logs = [slip('2026-12-01', 'Doomscroll news'), slip('2026-12-02', 'bored')];
    const options = needOptions('h', logs, 4);
    expect(options).toEqual(['bored', 'Doomscroll news', 'Stressed', 'Tired']);
  });
});
