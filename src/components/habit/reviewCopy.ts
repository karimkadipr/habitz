import type { HabitWeek, WeekReview } from '@/engine/review';
import { getT } from '@/i18n';

/** Second person, short, no guilt. */
export function reviewHeadline(r: Pick<WeekReview, 'scheduled' | 'showedUp'>): {
  title: string;
  message: string;
} {
  const t = getT().review;
  if (r.scheduled === 0) {
    return { title: t.freshStartTitle, message: t.freshStartMessage };
  }
  const tally = t.tally(r.showedUp, r.scheduled);
  const ratio = r.showedUp / r.scheduled;
  if (ratio >= 0.8) return { title: t.strongTitle, message: tally };
  if (ratio > 0) return { title: t.keptShowingTitle, message: t.keptShowingMessage(tally) };
  return { title: t.quietTitle, message: t.quietMessage };
}

/** "4 of 6 days · 1 kept small", or "Clear 4 of 6 days" for a habit you're breaking. */
export function weekTally(w: HabitWeek, kind: 'build' | 'break' = 'build'): string {
  const t = getT().review;
  if (w.scheduled === 0) return t.nothingScheduled;
  if (kind === 'break') return t.clearDays(w.showedUp, w.scheduled);
  const easier = w.mini > 0 ? t.keptSmall(w.mini) : '';
  return `${t.days(w.showedUp, w.scheduled)}${easier}`;
}
