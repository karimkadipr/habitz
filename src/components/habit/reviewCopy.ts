import type { HabitWeek, WeekReview } from '@/engine/review';

/** Second person, short, no guilt. */
export function reviewHeadline(r: Pick<WeekReview, 'scheduled' | 'showedUp'>): {
  title: string;
  message: string;
} {
  if (r.scheduled === 0) {
    return {
      title: 'A fresh start',
      message: 'Nothing was scheduled this week. Plan the next one.',
    };
  }
  const tally = `You showed up ${r.showedUp} of ${r.scheduled} times.`;
  const ratio = r.showedUp / r.scheduled;
  if (ratio >= 0.8) return { title: 'A strong week', message: tally };
  if (ratio > 0) return { title: 'You kept showing up', message: `${tally} Every one is a vote.` };
  return { title: 'A quiet week', message: 'It happens. The next one starts small.' };
}

/** "4 of 6 days · 1 kept small", or "Clear 4 of 6 days" for a habit you're breaking. */
export function weekTally(w: HabitWeek, kind: 'build' | 'break' = 'build'): string {
  if (w.scheduled === 0) return 'Nothing scheduled yet';
  if (kind === 'break') return `Clear ${w.showedUp} of ${w.scheduled} days`;
  const easier = w.mini > 0 ? ` · ${w.mini} kept small` : '';
  return `${w.showedUp} of ${w.scheduled} days${easier}`;
}
