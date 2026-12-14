import type { reminders as source } from '../en/reminders';
import { pluralAr } from '../plural';

export const reminders: typeof source = {
  channelName: 'تذكيرات العادات',
  actions: {
    done: 'تمّ',
    smallVersion: 'نسخة صغيرة',
    stayedClear: 'ابتعدتُ عنها',
  },

  smallStep: 'خطوة صغيرة اليوم.',
  breakCheckIn: 'لحظة مراجعة: هل ابتعدت عنها اليوم؟',
  freshDay: (name: string) => `يوم جديد مع ${name}`,
  oneSlip: 'زلّة واحدة لا تغيّر شيئًا. صعّبها على نفسك اليوم.',
  bringBack: (name: string) => `أعِد ${name} اليوم`,
  missingOnceWithSmall: (smallVersion: string) =>
    `لا بأس إن فاتتك مرة. النسخة الصغيرة تُحتسب: ${smallVersion}.`,
  missingOnce: 'لا بأس إن فاتتك مرة. النسخة الصغيرة تُحتسب، ولو دقيقتين.',

  stackTitle: (anchorName: string, habitName: string) => `بعد ${anchorName}: ${habitName}`,
  stackBody: 'الآن وقت مناسب.',

  oneStillOpen: (name: string) => `${name} ما زالت بانتظارك`,
  oneStillOpenBody: 'ما زال هناك وقت. النسخة الصغيرة تُحتسب.',
  manyStillOpen: (n: number) =>
    pluralAr(n, {
      one: 'عادة واحدة ما زالت بانتظارك',
      two: 'عادتان ما زالتا بانتظارك',
      few: `${n} عادات ما زالت بانتظارك`,
      many: `${n} عادة ما زالت بانتظارك`,
      other: `${n} عادة ما زالت بانتظارك`,
    }),
  manyStillOpenBody: (names: string) => `${names}. النسخة الصغيرة تُحتسب.`,
  listNames: (names: string[]) =>
    names.length < 2 ? names.join('') : `${names.slice(0, -1).join('، ')} و${names.at(-1)}`,

  comebacks: [
    {
      title: 'عاداتك ما زالت هنا',
      body: 'اختر واحدة وافعل أصغر نسخة منها. هذا يُحتسب.',
    },
    {
      title: 'بداية جديدة',
      body: 'تفويت بعض الأيام جزء من الطريق. ابدأ من جديد بعادة واحدة اليوم.',
    },
    {
      title: 'متى ما كنت مستعدًا',
      body: 'افتح Habitz واختر شيئًا صغيرًا لليوم.',
    },
  ],
};
