import type { reminders as source } from '../en/reminders';
import { pluralFr } from '../plural';

export const reminders: typeof source = {
  channelName: 'Rappels d’habitudes',
  actions: {
    done: 'Fait',
    smallVersion: 'Petite version',
    stayedClear: 'Tenu bon',
  },

  smallStep: 'Un petit pas aujourd’hui.',
  breakCheckIn: 'Petit point : as-tu tenu bon aujourd’hui ?',
  freshDay: (name: string) => `Un nouveau jour pour ${name}`,
  oneSlip: 'Un écart ne change rien. Rends-le difficile aujourd’hui.',
  bringBack: (name: string) => `Reprends ${name} aujourd’hui`,
  missingOnceWithSmall: (smallVersion: string) =>
    `Rater une fois, ce n’est rien. Une petite version compte : ${smallVersion}.`,
  missingOnce: 'Rater une fois, ce n’est rien. Une petite version compte, même deux minutes.',

  stackTitle: (anchorName: string, habitName: string) => `Après ${anchorName} : ${habitName}`,
  stackBody: 'C’est le bon moment.',

  oneStillOpen: (name: string) => `${name} t’attend encore`,
  oneStillOpenBody: 'Il est encore temps. Une petite version compte.',
  manyStillOpen: (n: number) =>
    `${n} ${pluralFr(n, 'habitude t’attend', 'habitudes t’attendent')} encore`,
  manyStillOpenBody: (names: string) => `${names}. Une petite version compte.`,
  listNames: (names: string[]) =>
    names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} et ${names.at(-1)}`,

  comebacks: [
    {
      title: 'Tes habitudes sont toujours là',
      body: 'Choisis-en une et fais la plus petite version. Ça compte.',
    },
    {
      title: 'Un nouveau départ',
      body: 'Rater des jours, ça fait partie du chemin. Recommence avec une habitude aujourd’hui.',
    },
    {
      title: 'Quand tu veux',
      body: 'Ouvre Habitz et choisis une petite chose pour aujourd’hui.',
    },
  ],
};
