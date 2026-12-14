import type { onboarding as source } from '../en/onboarding';

export const onboarding: typeof source = {
  step: (n, total) => `Étape ${n} sur ${total}`,
  continue: 'Continuer',
  languageTitle: 'Choisis ta langue',
  languageMessage: 'Tu pourras la changer plus tard dans les Réglages.',
  notificationsTitle: 'Un petit rappel, quand tu le veux',
  notificationsMessage: 'Habitz fonctionne mieux avec les notifications. Elles lui permettent de :',
  notificationsReasons: [
    "Te rappeler chaque habitude à l'heure que tu choisis",
    'Faire un point le soir si quelque chose reste à faire',
    'Cocher une habitude directement depuis la notification',
  ],
  notificationsPrivacy: 'Tout reste sur ton téléphone. Pas de compte, pas de pub.',
  enableNotifications: 'Activer les notifications',
  notificationsOn: 'Les notifications sont activées',
  notificationsOff:
    'Les notifications sont désactivées. Tu pourras les activer plus tard dans les réglages du téléphone.',
  notNow: 'Pas maintenant',
  howTitle: 'Commence petit.',
  howMessage: 'Quelques idées sur lesquelles Habitz repose :',
  howPoints: [
    {
      title: 'Une habitude à la fois',
      body: "Ajoute celle qui compte le plus. La suivante attend que celle-ci soit bien installée.",
    },
    {
      title: 'Deux minutes, ça compte',
      body: 'Journée chargée ? Fais une petite version, comme lire une page. Ça compte quand même.',
    },
    {
      title: 'Ne jamais rater deux fois',
      body: 'Rater une fois, c’est un accident. Habitz t’aide à reprendre dès le lendemain.',
    },
  ],
  begin: 'On commence',
};
