export const slip = {
  sheetA11y: (name: string) => `Log a slip for ${name}`,
  title: 'What were you needing just then?',
  message: 'A slip is information. Knowing the need helps you meet it another way.',
  ownWordsLabel: 'Or in your words',
  ownWordsPlaceholder: 'A break from work',
  logIt: 'Log it',
  cancel: 'Cancel',
  /** Offered as chips; the chosen one is saved as the slip's note. */
  commonNeeds: ['Bored', 'Stressed', 'Tired', 'Lonely', 'On autopilot', 'Celebrating'],
};
