import { pluralAr } from '../plural';
import type { habits as source } from '../en/habits';

export const habits: typeof source = {
  title: 'العادات',
  addHabit: 'أضف عادة',
  emptyTitle: 'ابدأ بعادة واحدة',
  emptyMessage: 'أضف العادة الأهم بالنسبة لك، بأيقونتها ولونها.',
  noSlot: (max: number) =>
    `${pluralAr(max, {
      one: 'مكانك الوحيد مشغول',
      two: 'المكانان مشغولان',
      few: `الأماكن الـ${max} كلها مشغولة`,
      many: `الأماكن الـ${max} كلها مشغولة`,
      other: `الأماكن الـ${max} كلها مشغولة`,
    })}. انقل عادة إلى قائمة الانتظار أولًا، أو غيّر الحد من الإعدادات.`,
  active: 'النشطة',
  queue: 'قائمة الانتظار',
  queueEmpty: 'هنا تنتظر العادات دورها. اسحب واحدة إلى الأعلى حين يتوفر مكان.',
  paused: 'متوقفة مؤقتًا',
  archived: 'المؤرشفة',
  show: 'إظهار',
  hide: 'إخفاء',
  pause: 'إيقاف مؤقت',
  archive: 'أرشفة',
  toQueue: 'إلى الانتظار',
  restore: 'استعادة',
  delete: 'حذف',
  deleteTitle: (name: string) => `حذف «${name}»؟`,
  deleteMessage: 'سيُحذف سجلها كاملًا من هذا الهاتف.',
  deleteConfirm: 'حذف العادة',
  row: {
    a11y: (name: string, rank: number) => `${name}، الأولوية ${rank}`,
    a11yHint: 'يفتح العادة. اسحب جانبًا لمزيد من الإجراءات.',
    startsOn: (date: string) => `تبدأ ${date}`,
    startsDatePattern: 'd MMM',
    drag: 'اسحب لإعادة الترتيب',
  },
  schedule: {
    everyDay: 'كل يوم',
    weekdays: 'أيام العمل',
    weekends: 'نهاية الأسبوع',
    separator: ' · ',
  },
  dayShort: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  dayLetter: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
  dayFull: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};
