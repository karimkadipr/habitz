import type { insights as source } from '../en/insights';
import { pluralFr } from '../plural';

export const insights: typeof source = {
  title: 'Tendances',
  emptyTitle: 'Rien à montrer pour l’instant',
  emptyMessage: 'Les tendances apparaissent dès que tu as une habitude active.',
  consistencyTitle: (weeks: number) => `Régularité, ${weeks} dernières semaines`,
  consistencyHint:
    'Par priorité. Les habitudes du haut sont celles à protéger quand la vie s’accélère.',
  valleyTitle: 'La vallée de la déception',
  valleyHint:
    'L’effort s’additionne jour après jour. Les résultats se cumulent, alors pendant des semaines ils semblent plus petits que le travail. Cet écart est normal, ce n’est pas le signe que ça ne marche pas.',
  votesInDays: (votes: number, days: number) =>
    `${votes} ${pluralFr(votes, 'vote', 'votes')} en ${days} ${pluralFr(days, 'jour', 'jours')}`,
  pastValley: 'Vallée franchie : c’est là que ça commence à devenir automatique.',
  keepVoting: (days: number) =>
    `Une habitude devient automatique en ${days} jours environ. Continue de voter.`,
  illustration:
    'L’effort, ce sont tes vrais passages. La courbe des résultats illustre l’effet cumulé, ce n’est pas une mesure.',
};
