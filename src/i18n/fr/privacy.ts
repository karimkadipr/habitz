import type { privacy as source } from '../en/privacy';

export const privacy: typeof source = {
  title: 'Confidentialité',
  headline: 'Tes données restent sur ce téléphone',
  intro: 'Habitz n’a ni compte, ni serveur, ni statistiques. L’app ne fait aucune requête réseau.',
  storesTitle: 'Ce que Habitz enregistre',
  storesBody:
    'Tes habitudes, les jours que tu notes et tes réglages, dans une base de données à l’intérieur de l’app. Tu peux l’exporter dans un fichier, la réimporter ou tout effacer depuis les Réglages.',
  healthTitle: 'Données de santé',
  healthBody:
    'Seulement si tu y relies une habitude, Habitz lit les pas du jour, les minutes de pleine conscience, les minutes d’exercice ou le sommeil de la nuit dernière dans Santé (Apple) ou Health Connect. L’app lit uniquement les types que tu relies, seulement quand elle est ouverte, et seulement pour marquer cette habitude comme faite.',
  healthNote:
    'Les données de santé ne sont jamais écrites, stockées, exportées ni envoyées : seule la marque « fait » de l’habitude est enregistrée. Tu peux couper l’accès à tout moment dans l’app Santé ou dans Health Connect.',
  notificationsTitle: 'Notifications et widget',
  notificationsBody:
    'Les rappels sont programmés sur le téléphone lui-même. Le widget de l’écran d’accueil affiche les noms de tes habitudes du jour et, sur iPhone, il garde les coches que tu fais jusqu’à ce que l’app les enregistre.',
};
