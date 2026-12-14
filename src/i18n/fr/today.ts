import type { today as source } from '../en/today';
import { pluralFr } from '../plural';

const days = (n: number) => `${n} ${pluralFr(n, 'jour', 'jours')}`;

export const today: typeof source = {
  // Tabs
  tabToday: "Aujourd'hui",
  tabHabits: 'Habitudes',
  tabSettings: 'Réglages',

  // Screen
  title: "Aujourd'hui",
  dateLine: 'EEEE d MMMM',
  doneOf: (done: number, total: number) => `${done} sur ${total} faites`,
  allDone: "C'est tout pour aujourd'hui.",
  nextUpStarting: (name: string, date: string) => `Ensuite : ${name}, à partir du ${date}.`,
  notScheduled: "Pas prévu aujourd'hui",
  emptyTitle: 'Rien en cours pour le moment',
  emptyMessage:
    "Ajoute l'habitude qui compte le plus. Choisis une icône et une couleur, et commence petit.",
  emptyAction: 'Ajouter une habitude',

  // Cue lines
  upNextAfter: (anchor: string) => `À suivre, après ${anchor}`,
  after: (cue: string) => `Après ${cue}`,

  // Long-press sheet
  sheetOverline: "Aujourd'hui",
  restDay: 'Jour de repos',
  restDayDescription: "Aujourd'hui ne comptera ni pour ni contre toi.",
  history: 'Historique et jours passés',
  historyDescription: 'Voir ta série et modifier les jours précédents.',
  iSlipped: "J'ai fait un écart",
  iSlippedDescription: 'Note ce dont tu avais besoin.',
  didSmallVersion: 'Petite version faite',
  smallVersionStillCounts: (smallVersion: string) => `${smallVersion}. Ça compte quand même.`,
  smallVersionDescription: 'Ça compte quand même, et la série continue.',
  notDoneToday: "Pas fait aujourd'hui",
  notDoneDescription: 'Le moment est passé. Demain, on repart à zéro.',

  // Habit row
  restingToday: "Repos aujourd'hui",
  stayedClearToday: "Tenu bon aujourd'hui",
  slippedWithNote: (note: string) => `Écart · ${note}`,
  slippedToday: "Un écart aujourd'hui",
  stayClearToday: "Tenir bon aujourd'hui",
  breakingChip: 'À arrêter',
  streak: (n: number) => `Série de ${days(n)}`,
  streakA11y: (n: number, isBreak: boolean) =>
    `${days(n)} ${isBreak ? 'sans écart ' : ''}d'affilée`,

  // Check button
  checkLabel: (name: string, state: string) => `${name} : ${state}`,
  checkOpen: 'pas encore fait',
  checkOpenBreak: 'pas encore noté',
  checkStayedClear: 'tenu bon',
  checkSlipped: 'écart',
  checkNotDone: "pas fait aujourd'hui",
  checkDone: 'fait',
  checkMini: 'petite version',
  checkSkipped: 'repos',
  checkHint: 'Appui long pour une petite version, un jour de repos ou pour noter pas fait.',
  checkHintBreak:
    "Touche si tu as tenu bon aujourd'hui. Appui long si tu as fait un écart ou pour te reposer.",

  // Focus card
  focusBreakOverline: 'Un nouveau jour',
  focusBreakTitle: (name: string) => `${name} a eu le dessus. Aujourd'hui est un nouveau jour.`,
  focusBreakFriction: (friction: string) =>
    `Rends-le un peu plus difficile aujourd'hui : ${friction}.`,
  focusBreakNoFriction: "Qu'est-ce qui pourrait le rendre un peu plus difficile aujourd'hui ?",
  focusOverline: 'On reprend',
  focusTitle: (name: string) => `${name} a glissé. On s'y remet aujourd'hui.`,
  focusSmallVersion: (smallVersion: string) => `Une petite version compte : ${smallVersion}.`,
  focusSmallVersionDefault: 'Une petite version compte. Même deux minutes.',

  // Banners
  reviewOverline: 'Bilan de la semaine',
  reviewTitle: 'Cinq minutes pour regarder en arrière et préparer la semaine',
  reviewStart: 'Commencer',
  reviewHint: 'Ouvre le bilan de la semaine',
  suggestionOpen: 'Ouvrir',
  suggestionHint: 'Ouvre la suggestion',

  // Dot strip
  dotsA11y: (done: number, counted: number) => `${done} jours faits sur ${counted}`,
  dotDone: 'fait',
  dotMini: 'petite version',
  dotMissed: 'manqué',
  dotRest: 'repos',
  dotFuture: 'à venir',
};
