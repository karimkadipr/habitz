import { pluralAr } from '../plural';
import type { habitPage as source } from '../en/habitPage';

const days = (n: number) =>
  pluralAr(n, {
    zero: `${n} يوم`,
    one: 'يوم واحد',
    two: 'يومان',
    few: `${n} أيام`,
    many: `${n} يومًا`,
    other: `${n} يوم`,
  });

/** The noun alone, after a number: "5 أيام", "12 يومًا". */
const dayNoun = (n: number) =>
  pluralAr(n, { one: 'يوم', two: 'يومين', few: 'أيام', many: 'يومًا', other: 'يوم' });

export const habitPage: typeof source = {
  edit: 'تعديل',
  mark: {
    done: 'منجزة',
    mini: 'نسخة صغيرة',
    missed: 'فائتة',
    rest: 'راحة',
    future: 'لم تُسجَّل بعد',
  },
  breakMark: {
    done: 'صمدت',
    missed: 'زلّة',
  },
  state: {
    active: 'نشطة',
    queued: 'في الانتظار',
    paused: 'متوقفة مؤقتًا',
    archived: 'مؤرشفة',
  },
  badge: (priority: number, state: string) => `#${priority} · ${state}`,
  doneByDefault: 'منجزة افتراضيًا',
  clearByDefault: 'صامد افتراضيًا',
  notLogged: 'غير مسجّل',
  today: 'اليوم',
  yesterday: 'أمس',
  dayPattern: 'EEEE d MMM',
  sheet: {
    done: 'منجزة',
    stayedClear: 'صمدت',
    slipped: 'زلّة',
    small: 'نسخة صغيرة',
    smallHint: 'تُحتسب أيضًا.',
    notDone: 'لم تُنجز',
    rest: 'يوم راحة',
    restHint: 'لا يُحتسب لك ولا عليك.',
    clear: 'مسح',
    clearToDefault: 'العودة إلى الافتراضي.',
    clearToNothing: 'كأن شيئًا لم يُسجَّل.',
  },
  ringCaption: (n: number) => `آخر ${days(n)}`,
  activeSince: (date: string) => `نشطة منذ ${date}`,
  activeSincePattern: 'd MMM',
  steady: 'ثابتة.',
  atRisk: 'تستحق أن تعود إليها.',
  building: 'في طور البناء.',
  currentStreak: 'السلسلة الحالية',
  bestStreak: 'أفضل سلسلة',
  daysClear: 'أيام صمود',
  timesShownUp: 'مرات الحضور',
  plan: 'الخطة',
  last30: 'آخر 30 يومًا',
  kept: (amount: string, unit: string) => `وفّرت ${amount} ${unit}`,
  costLine: (n: number, amount: string, unit: string) =>
    `${days(n)} صمود، بمعدل ${amount} ${unit} لكل زلّة.`,
  need: 'الحاجة وراءها',
  slipNotes: 'ما دوّنته عند الزلّات',
  harder: 'اجعلها أصعب',
  easy: 'اجعلها سهلة',
  stepSetUp: 'جاهزة',
  stepToDo: 'للتنفيذ',
  smallVersion: 'نسخة الدقيقتين',
  pairedWith: 'مقرونة بـ',
  autoCheck: 'تُنجز تلقائيًا',
  autoCheckAt: (goal: string, source: string | null) =>
    `عند ${goal}${source ? `، من ${source}` : ''}.`,
  lastNight: (value: string, unit: string) => `الليلة الماضية: ${value} ${unit}`,
  todaySoFar: (value: string, unit: string) => `اليوم حتى الآن: ${value} ${unit}`,
  noHealthData: 'لم تُقرأ أي بيانات اليوم بعد. تأكد أن Habitz مسموح له بقراءتها.',
  last12Weeks: 'آخر 12 أسبوعًا',
  tapDay: 'المس يومًا لتغييره.',
  recentDays: 'الأيام الأخيرة',
  changeDay: 'تغيير هذا اليوم.',
  showEarlier: 'عرض أيام سابقة',
  heatmapA11y: (weeks: number, name: string) =>
    `آخر ${pluralAr(weeks, {
      one: 'أسبوع',
      two: 'أسبوعين',
      few: `${weeks} أسابيع`,
      many: `${weeks} أسبوعًا`,
      other: `${weeks} أسبوع`,
    })} من ${name}`,
  intention: {
    after: 'بعد',
    iWill: 'سأقوم بـ',
    then: 'ثم',
  },
  chart: {
    day: (n: number) => `اليوم ${n}`,
    effort: 'الجهد',
    results: 'النتائج',
    weekOf: (date: string) => `أسبوع ${date}`,
    weekPattern: 'd MMM',
    nothingScheduled: 'لا شيء مجدول',
    daysOf: (shown: number, scheduled: number) => `${shown} من ${scheduled} ${dayNoun(scheduled)}`,
  },
};
