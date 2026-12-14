import type { suggestions as source } from '../en/suggestions';

export const suggestions: typeof source = {
  // Break habit, after a slip
  breakRecoverOverline: 'يوم جديد',
  breakRecoverTitle: (name: string) => `غلبتك ${name}. لا بأس.`,
  breakRecoverFriction: (friction: string) => `تعثّر واحد لا يغيّر شيئًا. صعّبها اليوم: ${friction}.`,
  breakRecoverNoFriction: 'تعثّر واحد لا يغيّر شيئًا. ما الذي قد يجعلها أصعب قليلًا اليوم؟',
  gotIt: 'فهمت',
  notNow: 'ليس الآن',

  // Break habit, ready to start
  breakUnlockTitle: (name: string) => `حان وقت التصدّي لـ ${name}؟`,
  breakUnlockMessage: (name: string) =>
    `كل ما تعمل عليه ثابت. الخطوة التالية: الابتعاد عن ${name}.`,
  startToday: 'ابدأ اليوم',
  notYet: 'ليس بعد',

  // Build habit, after a miss
  recoverOverline: 'لنعد إليها',
  recoverTitle: (name: string) => `فاتتك ${name}. لا بأس.`,
  recoverSmallVersion: (smallVersion: string) =>
    `تفويتها مرة واحدة مجرد صدفة. اليوم تكفي نسخة صغيرة: ${smallVersion}.`,
  recoverDefault: 'تفويتها مرة واحدة مجرد صدفة. اليوم تكفي نسخة صغيرة: دقيقتان تُحسبان.',
  didSmallVersion: 'أنجزت نسخة صغيرة',

  // Build habit, ready to start
  unlockOverline: 'مستعد للمزيد',
  unlockTitle: (name: string) => `حان وقت البدء بـ ${name}؟`,
  unlockMessage: (name: string) => `كل ما تعمل عليه ثابت. ${name} هي التالية. ابدأ صغيرًا.`,
  unlockPrimary: (name: string) => `ابدأ ${name} اليوم`,

  // Waiting for its start date
  waitingOverline: 'التالية',
  waitingTitle: (name: string) => `${name} هي التالية`,
  waitingMessage: 'تبدأ في موعدها المخطط له.',
  okay: 'حسنًا',
  close: 'إغلاق',
};
