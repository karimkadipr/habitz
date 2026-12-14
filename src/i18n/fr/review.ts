import type { review as source } from '../en/review';
import { pluralFr } from '../plural';

export const review: typeof source = {
  title: 'Bilan de la semaine',
  dayPattern: 'd MMM',
  freshStartTitle: 'Un nouveau départ',
  freshStartMessage: 'Rien n’était prévu cette semaine. Prépare la suivante.',
  tally: (showedUp: number, scheduled: number) =>
    `Tu as été au rendez-vous ${showedUp} fois sur ${scheduled}.`,
  strongTitle: 'Une belle semaine',
  keptShowingTitle: 'Tu as continué à venir',
  keptShowingMessage: (tally: string) => `${tally} Chaque fois compte comme un vote.`,
  quietTitle: 'Une semaine calme',
  quietMessage: 'Ça arrive. La prochaine commence petit.',
  nothingScheduled: 'Rien de prévu pour l’instant',
  clearDays: (showedUp: number, scheduled: number) =>
    `Tenu ${showedUp} ${pluralFr(scheduled, 'jour', 'jours')} sur ${scheduled}`,
  days: (showedUp: number, scheduled: number) =>
    `${showedUp} ${pluralFr(scheduled, 'jour', 'jours')} sur ${scheduled}`,
  keptSmall: (n: number) => ` · ${n} en ${pluralFr(n, 'version réduite', 'versions réduites')}`,
  yourWeek: 'Ta semaine',
  slippedTitle: 'Ce qui a glissé',
  slippedHint: 'Réduis-la plutôt que d’arrêter. Être là compte plus que la taille.',
  slippedBreak:
    'Qu’est-ce qui rendrait la rechute plus difficile la semaine prochaine ? Ajoute une étape pour compliquer les choses.',
  slippedBuild:
    'Qu’est-ce qui t’aiderait à être au rendez-vous la semaine prochaine ? Une version plus petite, un meilleur moment ou un signal.',
  makeHarder: 'Compliquer',
  adjust: 'L’ajuster',
  keepAsIs: 'La garder telle quelle',
  keepingAsIs: 'On la garde telle quelle.',
  pause: 'La mettre en pause',
  paused: 'En pause. Elle t’attend dans Habitudes.',
  decisions: 'Décisions',
  orderTitle: 'Ordre pour la semaine prochaine',
  orderHint: 'Celle du haut est protégée en premier quand ça se complique.',
  moveUp: (name: string) => `Monter ${name}`,
  moveDown: (name: string) => `Descendre ${name}`,
  finish: 'Terminer le bilan',
};
