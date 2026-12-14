import type { settings as source } from '../en/settings';
import { pluralFr } from '../plural';

const habitCount = (n: number) => `${n} ${pluralFr(n, 'habitude', 'habitudes')}`;
const dayCount = (n: number) => `${n} ${pluralFr(n, 'jour', 'jours')}`;

export const settings: typeof source = {
  title: 'Réglages',
  slots: {
    title: 'Habitudes à la fois',
    hint: 'Combien d’habitudes tu travailles en même temps. Moins, c’est plus facile à tenir.',
    overLimit: (active: number) =>
      `Tu as ${active} habitudes actives. Rien ne change tant que tu n’en passes pas certaines en file d’attente.`,
  },
  lookBack: {
    title: 'Regarder en arrière',
    insights: 'Tendances',
    insightsSubtitle: 'Régularité par priorité, 8 dernières semaines',
    review: 'Bilan de la semaine',
    reviewSubtitle: 'Regarde en arrière, puis prépare la semaine suivante',
  },
  reminders: {
    title: 'Rappels',
    hint: 'Les nouvelles habitudes commencent avec cette heure. Chacune peut avoir la sienne, et les rappels ne viennent que les jours prévus.',
    none: 'Aucun',
    otherTime: 'Ou une autre heure (24 h)',
    otherTimeInvalid: 'Utilise heures:minutes, comme 08:15.',
    applyToUnset: (time: string, n: number) =>
      `Utiliser ${time} pour ${habitCount(n)} sans rappel`,
    applied: (n: number, time: string) =>
      `${habitCount(n)} ${pluralFr(n, 'te rappellera', 'te rappelleront')} désormais à ${time}.`,
  },
  checkIn: {
    title: 'Point du soir',
    hint: 'Un petit mot le soir avec les habitudes encore ouvertes ce jour-là. Rien ne vient si tout est fait.',
    off: 'Désactivé',
    nudges: 'Me faire signe quand je m’éloigne',
    nudgesSubtitle: 'Un mot doux après 3, 8 et 15 jours sans ouvrir Habitz.',
  },
  appearance: {
    title: 'Apparence',
    system: 'Automatique',
    light: 'Clair',
    dark: 'Sombre',
  },
  language: {
    title: 'Langue',
    reopenTitle: 'Presque fini',
    reopenMessage: 'Ferme Habitz et rouvre-le pour finir de changer de langue.',
    ok: 'OK',
  },
  data: {
    title: 'Tes données',
    hint: 'Tout reste sur ce téléphone. Pas de compte, pas de serveur.',
    export: 'Exporter une sauvegarde',
    import: 'Importer une sauvegarde',
    privacy: 'Confidentialité',
    deleteAll: 'Effacer toutes les données',
    exportFailed: 'Export impossible. Un souci est survenu en préparant le fichier.',
    unreadable: 'Impossible de lire ce fichier.',
    importFailed: (reason: string) => `Import impossible. ${reason}`,
    importNothingChanged: 'Import impossible. Rien n’a été modifié.',
    replaceTitle: 'Tout remplacer sur ce téléphone ?',
    replaceMessage: (fileName: string, habits: number, days: number) =>
      `${fileName} : ${habitCount(habits)}, ${dayCount(days)} au rendez-vous. Ce qui est sur ce téléphone sera remplacé.`,
    replace: 'Remplacer',
    restored: 'Sauvegarde restaurée. Tes habitudes et ton historique sont de retour.',
    deleteTitle: 'Effacer toutes les données ?',
    deleteMessage:
      'Chaque habitude et chaque jour noté seront retirés de ce téléphone. Exporte d’abord si tu veux en garder une copie.',
    deleteConfirm: 'Tout effacer',
  },
  backupErrors: {
    notJson: 'Ce fichier n’est pas du JSON valide.',
    notHabitz: 'Ce n’est pas un export Habitz.',
    tooNew: 'Cet export vient d’une version plus récente de Habitz.',
    missingLists: 'Il manque les habitudes ou l’historique dans cet export.',
    habitNotObject: (n: number) => `L’habitude ${n} n’est pas un objet.`,
    habitBadDays: (n: number) => `L’habitude ${n} a des jours prévus invalides.`,
    habitNoId: (n: number) => `L’habitude ${n} n’a pas d’identifiant.`,
    habitNoName: (n: number) => `L’habitude ${n} n’a pas de nom.`,
    habitNoPriority: (n: number) => `L’habitude ${n} n’a pas de priorité.`,
    habitBadState: (n: number) => `L’habitude ${n} a un état inconnu.`,
    habitNoCreated: (n: number) => `L’habitude ${n} n’a pas de date de création.`,
    duplicateId: 'Deux habitudes ont le même identifiant.',
    logBadDate: (n: number) => `L’entrée ${n} a une date invalide.`,
    logBadValue: (n: number) => `L’entrée ${n} a une valeur inconnue.`,
  },
  share: {
    title: 'Données Habitz',
    dialogTitle: 'Enregistrer ta sauvegarde Habitz',
  },
  version: (v: string) => `Habitz ${v}`,
};
