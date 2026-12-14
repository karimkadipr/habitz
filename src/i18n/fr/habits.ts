import { pluralFr } from '../plural';
import type { habits as source } from '../en/habits';

export const habits: typeof source = {
  title: 'Habitudes',
  addHabit: 'Ajouter une habitude',
  emptyTitle: 'Commence par une habitude',
  emptyMessage: 'Ajoute celle qui compte le plus, avec son icône et sa couleur.',
  noSlot: (max: number) =>
    `${pluralFr(max, `Ta seule place est prise`, `Tes ${max} places sont prises`)}. Remets-en une dans la file d’abord, ou change la limite dans les Réglages.`,
  active: 'Actives',
  queue: 'File d’attente',
  queueEmpty:
    'Les habitudes qui attendent leur tour vont ici. Fais-en glisser une vers le haut quand une place se libère.',
  paused: 'En pause',
  archived: 'Archivées',
  show: 'Afficher',
  hide: 'Masquer',
  pause: 'Pause',
  archive: 'Archiver',
  toQueue: 'En file',
  restore: 'Restaurer',
  delete: 'Supprimer',
  deleteTitle: (name: string) => `Supprimer « ${name} » ?`,
  deleteMessage: 'Tout son historique sera effacé de ce téléphone.',
  deleteConfirm: 'Supprimer l’habitude',
  row: {
    a11y: (name: string, rank: number) => `${name}, priorité ${rank}`,
    a11yHint: 'Ouvre l’habitude. Balaie vers la gauche pour plus d’actions.',
    startsOn: (date: string) => `Dès le ${date}`,
    startsDatePattern: 'd MMM',
    drag: 'Faire glisser pour réordonner',
  },
  schedule: {
    everyDay: 'Tous les jours',
    weekdays: 'En semaine',
    weekends: 'Le week-end',
    separator: ' · ',
  },
  dayShort: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
  dayLetter: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
  dayFull: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
};
