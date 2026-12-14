/** Second person, short, no guilt. */
export const suggestions = {
  // Break habit, after a slip
  breakRecoverOverline: 'A fresh day',
  breakRecoverTitle: (name: string) => `${name} got you. That's okay.`,
  breakRecoverFriction: (friction: string) =>
    `One slip changes nothing. Make it harder today: ${friction}.`,
  breakRecoverNoFriction: 'One slip changes nothing. What could make it a little harder today?',
  gotIt: 'Got it',
  notNow: 'Not now',

  // Break habit, ready to start
  breakUnlockTitle: (name: string) => `Time to take on ${name}?`,
  breakUnlockMessage: (name: string) =>
    `Everything you're working on is steady. Next in line: staying clear of ${name}.`,
  startToday: 'Start today',
  notYet: 'Not yet',

  // Build habit, after a miss
  recoverOverline: 'Bring it back',
  recoverTitle: (name: string) => `${name} slipped. That's okay.`,
  recoverSmallVersion: (smallVersion: string) =>
    `Missing once is an accident. Today, a small version is enough: ${smallVersion}.`,
  recoverDefault:
    'Missing once is an accident. Today, a small version is enough: two minutes counts.',
  didSmallVersion: 'Did a small version',

  // Build habit, ready to start
  unlockOverline: 'Ready for more',
  unlockTitle: (name: string) => `Time to start ${name}?`,
  unlockMessage: (name: string) =>
    `Everything you're working on is steady. ${name} is next in line. Start small.`,
  unlockPrimary: (name: string) => `Start ${name} today`,

  // Waiting for its start date
  waitingOverline: 'Next up',
  waitingTitle: (name: string) => `${name} is next`,
  waitingMessage: 'It starts on its planned date.',
  okay: 'Okay',
  close: 'Close',
};
