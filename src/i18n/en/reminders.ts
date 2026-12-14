import { plural } from '../plural';

export const reminders = {
  channelName: 'Habit reminders',
  actions: {
    done: 'Done',
    smallVersion: 'Small version',
    stayedClear: 'Stayed clear',
  },

  // A habit's own reminder.
  smallStep: 'A small step today.',
  breakCheckIn: 'Check in: did you stay clear today?',
  freshDay: (name: string) => `A fresh day for ${name}`,
  oneSlip: 'One slip changes nothing. Make it hard today.',
  bringBack: (name: string) => `Bring ${name} back today`,
  missingOnceWithSmall: (smallVersion: string) =>
    `Missing once is fine. A small version counts: ${smallVersion}.`,
  missingOnce: 'Missing once is fine. A small version counts, even two minutes.',

  // Habit stacking.
  stackTitle: (anchorName: string, habitName: string) => `After ${anchorName}: ${habitName}`,
  stackBody: 'Now is a good moment.',

  // Evening check-in.
  oneStillOpen: (name: string) => `${name} is still open`,
  oneStillOpenBody: 'There is still time. A small version counts.',
  manyStillOpen: (n: number) => `${n} ${plural(n, 'habit', 'habits')} still open`,
  manyStillOpenBody: (names: string) => `${names}. A small version counts.`,
  /** "Read, Walk and Stretch". */
  listNames: (names: string[]) =>
    names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`,

  // After days away, in order.
  comebacks: [
    {
      title: 'Your habits are still here',
      body: 'Pick one and do the smallest version. That counts.',
    },
    {
      title: 'A fresh start',
      body: 'Missing days is part of it. Begin again with one habit today.',
    },
    { title: 'Ready when you are', body: 'Open Habitz and choose one small thing for today.' },
  ],
};
