import type { app as source } from '../en/app';

export const app: typeof source = {
  back: 'رجوع',
  errorTitle: 'حدث خطأ ما',
  dbError: (message: string) => `تعذّر فتح بياناتك المحلية: ${message}`,
};
