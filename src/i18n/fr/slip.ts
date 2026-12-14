import type { slip as source } from '../en/slip';

export const slip: typeof source = {
  sheetA11y: (name: string) => `Noter un écart pour ${name}`,
  title: 'De quoi avais-tu besoin à ce moment-là ?',
  message: "Un écart, c'est une information. Connaître le besoin aide à y répondre autrement.",
  ownWordsLabel: 'Ou avec tes mots',
  ownWordsPlaceholder: 'Une pause dans le travail',
  logIt: 'Noter',
  cancel: 'Annuler',
  commonNeeds: [
    'Ennui',
    'Stress',
    'Fatigue',
    'Solitude',
    'En pilote automatique',
    'Envie de fêter',
  ],
};
