import { plural } from '../plural';

export const insights = {
  title: 'Insights',
  emptyTitle: 'Nothing to show yet',
  emptyMessage: 'Insights appear once you have an active habit.',
  consistencyTitle: (weeks: number) => `Consistency, last ${weeks} weeks`,
  consistencyHint: 'By priority. The top habits are the ones to protect when life gets busy.',
  valleyTitle: 'The valley of disappointment',
  valleyHint:
    "Effort adds up day by day. Results compound, so for weeks they feel smaller than the work. That gap is normal, not a sign it isn't working.",
  votesInDays: (votes: number, days: number) =>
    `${votes} ${plural(votes, 'vote', 'votes')} in ${days} ${plural(days, 'day', 'days')}`,
  pastValley: 'Past the valley: this is where it starts to feel automatic.',
  keepVoting: (days: number) => `Habits take around ${days} days to feel automatic. Keep voting.`,
  illustration:
    'Effort is your real check-ins. The results line is an illustration of compounding, not a measurement.',
};
