import type { review as source } from '../en/review';
import { pluralAr } from '../plural';

/** "3 من 6 أيام", "1 من يومين", "4 من 12 يومًا". */
const ofDays = (showedUp: number, scheduled: number) =>
  pluralAr(scheduled, {
    one: `${showedUp} من يوم واحد`,
    two: `${showedUp} من يومين`,
    few: `${showedUp} من ${scheduled} أيام`,
    many: `${showedUp} من ${scheduled} يومًا`,
    other: `${showedUp} من ${scheduled} يوم`,
  });

export const review: typeof source = {
  title: 'المراجعة الأسبوعية',
  dayPattern: 'd MMM',
  freshStartTitle: 'بداية جديدة',
  freshStartMessage: 'لم يكن هناك شيء مجدول هذا الأسبوع. خطّط للأسبوع القادم.',
  tally: (showedUp: number, scheduled: number) => `حضرت ${showedUp} من أصل ${scheduled}.`,
  strongTitle: 'أسبوع قوي',
  keptShowingTitle: 'واصلت الحضور',
  keptShowingMessage: (tally: string) => `${tally} كل مرة صوت يُحسب لك.`,
  quietTitle: 'أسبوع هادئ',
  quietMessage: 'يحدث هذا. الأسبوع القادم يبدأ بخطوة صغيرة.',
  nothingScheduled: 'لا شيء مجدول بعد',
  clearDays: (showedUp: number, scheduled: number) => `صمدت ${ofDays(showedUp, scheduled)}`,
  days: (showedUp: number, scheduled: number) => ofDays(showedUp, scheduled),
  keptSmall: (n: number) => ` · ${n} منها بنسخة مصغّرة`,
  yourWeek: 'أسبوعك',
  slippedTitle: 'ما الذي تعثّر',
  slippedHint: 'صغّرها بدل أن تتوقف. الحضور أهم من الحجم.',
  slippedBreak: 'ما الذي يجعل الانزلاق أصعب الأسبوع القادم؟ أضف خطوة تجعله أصعب.',
  slippedBuild: 'ما الذي يسهّل عليك الحضور الأسبوع القادم؟ نسخة أصغر، أو وقت أنسب، أو إشارة تذكّرك.',
  makeHarder: 'اجعلها أصعب',
  adjust: 'عدّلها',
  keepAsIs: 'أبقها كما هي',
  keepingAsIs: 'ستبقى كما هي.',
  pause: 'أوقفها مؤقتًا',
  paused: 'أُوقفت مؤقتًا. تنتظرك في العادات.',
  decisions: 'قرارات',
  orderTitle: 'الترتيب للأسبوع القادم',
  orderHint: 'العادة في الأعلى تُحمى أولًا حين تزدحم الأمور.',
  moveUp: (name: string) => `انقل ${name} إلى الأعلى`,
  moveDown: (name: string) => `انقل ${name} إلى الأسفل`,
  finish: 'إنهاء المراجعة',
};
