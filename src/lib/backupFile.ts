import { format } from 'date-fns';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';

import { type Backup, parseBackup } from '@/db/backup';
import { exportAll } from '@/db/repo';
import { getT } from '@/i18n';

/**
 * Backups are plain JSON files the user keeps wherever they like (Files, Drive,
 * email to self). Nothing is uploaded by the app itself: the OS share sheet does it.
 */
export async function shareBackup(now = new Date()) {
  const t = getT().settings.share;
  const json = JSON.stringify(exportAll(now.toISOString()), null, 2);
  if (!(await Sharing.isAvailableAsync())) {
    await Share.share({ title: t.title, message: json });
    return;
  }
  const file = new File(Paths.cache, `habitz-${format(now, 'yyyy-MM-dd')}.json`);
  file.create({ overwrite: true });
  await file.write(json);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    UTI: 'public.json',
    dialogTitle: t.dialogTitle,
  });
}

export type PickedBackup =
  | { status: 'canceled' }
  | { status: 'invalid'; error: string }
  | { status: 'ok'; backup: Backup; fileName: string };

/** Let the user pick an exported file and validate it. Writes nothing. */
export async function pickBackup(): Promise<PickedBackup> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });
  if (result.canceled) return { status: 'canceled' };
  const asset = result.assets[0];
  const parsed = parseBackup(await new File(asset.uri).text());
  return parsed.ok
    ? { status: 'ok', backup: parsed.backup, fileName: asset.name }
    : { status: 'invalid', error: parsed.error };
}
