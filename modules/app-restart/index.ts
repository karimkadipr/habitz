/** Android only: restart the app so a change of layout direction (Arabic) applies everywhere. */
import { requireOptionalNativeModule } from 'expo';

const native = requireOptionalNativeModule<{ restart(): boolean }>('AppRestart');

/** False when the app can't restart itself (iOS): ask the user to reopen it. */
export function restartApp(): boolean {
  return native?.restart() ?? false;
}
