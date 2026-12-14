import type { suggestions as source } from '../en/suggestions';

export const suggestions: typeof source = {
  // Break habit, after a slip
  breakRecoverOverline: 'Un nouveau jour',
  breakRecoverTitle: (name: string) => `${name} a eu le dessus. Ce n'est pas grave.`,
  breakRecoverFriction: (friction: string) =>
    `Un écart ne change rien. Rends-le plus difficile aujourd'hui : ${friction}.`,
  breakRecoverNoFriction:
    "Un écart ne change rien. Qu'est-ce qui pourrait le rendre un peu plus difficile aujourd'hui ?",
  gotIt: 'Compris',
  notNow: 'Pas maintenant',

  // Break habit, ready to start
  breakUnlockTitle: (name: string) => `Le moment de t'attaquer à ${name} ?`,
  breakUnlockMessage: (name: string) =>
    `Tout ce que tu fais tient bien. Prochaine étape : te passer de ${name}.`,
  startToday: "Commencer aujourd'hui",
  notYet: 'Pas encore',

  // Build habit, after a miss
  recoverOverline: 'On reprend',
  recoverTitle: (name: string) => `${name} a glissé. Ce n'est pas grave.`,
  recoverSmallVersion: (smallVersion: string) =>
    `Manquer une fois, c'est un accident. Aujourd'hui, une petite version suffit : ${smallVersion}.`,
  recoverDefault:
    "Manquer une fois, c'est un accident. Aujourd'hui, une petite version suffit : deux minutes, ça compte.",
  didSmallVersion: 'Petite version faite',

  // Build habit, ready to start
  unlockOverline: 'Place à la suite',
  unlockTitle: (name: string) => `Le moment de commencer ${name} ?`,
  unlockMessage: (name: string) =>
    `Tout ce que tu fais tient bien. ${name} est la prochaine étape. Commence petit.`,
  unlockPrimary: (name: string) => `Commencer ${name} aujourd'hui`,

  // Waiting for its start date
  waitingOverline: 'À suivre',
  waitingTitle: (name: string) => `${name} est la prochaine`,
  waitingMessage: 'Elle commence à la date prévue.',
  okay: "D'accord",
  close: 'Fermer',
};
