export const onboarding = {
  step: (n: number, total: number) => `Step ${n} of ${total}`,
  continue: 'Continue',
  languageTitle: 'Choose your language',
  languageMessage: 'You can change it later in Settings.',
  notificationsTitle: 'A gentle nudge, when you want it',
  notificationsMessage: 'Habitz works best with notifications on. They are how it can:',
  notificationsReasons: [
    'Remind you at the time you pick for each habit',
    'Check in once in the evening if something is still open',
    'Let you tick a habit right from the notification',
  ],
  notificationsPrivacy: 'Everything stays on your phone. No account, no ads.',
  enableNotifications: 'Enable notifications',
  notificationsOn: 'Notifications are on',
  notificationsOff: 'Notifications are off. You can turn them on later in your phone settings.',
  notNow: 'Not now',
  howTitle: 'Start small.',
  howMessage: 'A few ideas Habitz is built on:',
  howPoints: [
    {
      title: 'One habit at a time',
      body: 'Add the one that matters most. The next one waits until this one feels steady.',
    },
    {
      title: 'Two minutes counts',
      body: 'Busy day? Do a small version, like reading one page. It still counts.',
    },
    {
      title: 'Never miss twice',
      body: 'Missing once is an accident. Habitz helps you bring it back the next day.',
    },
  ],
  begin: "Let's begin",
};
