import type { app as source } from '../en/app';

export const app: typeof source = {
  back: 'Retour',
  errorTitle: 'Un souci est survenu',
  dbError: (message: string) => `Impossible d’ouvrir tes données locales : ${message}`,
};
