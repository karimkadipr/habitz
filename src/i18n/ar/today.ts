import type { today as source } from '../en/today';
import { pluralAr } from '../plural';

const days = (n: number) =>
  pluralAr(n, {
    one: 'يوم واحد',
    two: 'يومان',
    few: `${n} أيام`,
    many: `${n} يومًا`,
    other: `${n} يوم`,
  });

export const today: typeof source = {
  // Tabs
  tabToday: 'اليوم',
  tabHabits: 'العادات',
  tabSettings: 'الإعدادات',

  // Screen
  title: 'اليوم',
  dateLine: 'EEEE d MMMM',
  doneOf: (done: number, total: number) => `${done} من ${total} تمّت`,
  allDone: 'هذا كل شيء لليوم.',
  nextUpStarting: (name: string, date: string) => `التالي: ${name}، ابتداءً من ${date}.`,
  notScheduled: 'غير مجدولة اليوم',
  emptyTitle: 'لا شيء نشط بعد',
  emptyMessage: 'أضف العادة الأهم لك. اختر أيقونة ولونًا، وابدأ صغيرًا.',
  emptyAction: 'أضف عادة',

  // Cue lines
  upNextAfter: (anchor: string) => `التالية، بعد ${anchor}`,
  after: (cue: string) => `بعد ${cue}`,

  // Long-press sheet
  sheetOverline: 'اليوم',
  restDay: 'يوم راحة',
  restDayDescription: 'لن يُحسب اليوم لك ولا عليك.',
  history: 'السجل والأيام السابقة',
  historyDescription: 'شاهد سلسلتك وعدّل الأيام السابقة.',
  iSlipped: 'تعثّرت',
  iSlippedDescription: 'دوّن ما كنت تحتاجه.',
  didSmallVersion: 'أنجزت نسخة صغيرة',
  smallVersionStillCounts: (smallVersion: string) => `${smallVersion}. وهذا يُحسب.`,
  smallVersionDescription: 'تُحسب، وتحافظ على السلسلة.',
  notDoneToday: 'لم تُنجز اليوم',
  notDoneDescription: 'فات وقتها. غدًا بداية جديدة.',

  // Habit row
  restingToday: 'راحة اليوم',
  stayedClearToday: 'صمدت اليوم',
  slippedWithNote: (note: string) => `تعثّر · ${note}`,
  slippedToday: 'تعثّر اليوم',
  stayClearToday: 'اصمد اليوم',
  breakingChip: 'للإقلاع',
  streak: (n: number) => `${days(n)} على التوالي`,
  streakA11y: (n: number, isBreak: boolean) =>
    `${days(n)} على التوالي${isBreak ? ' دون تعثّر' : ''}`,

  // Check button
  checkLabel: (name: string, state: string) => `${name}: ${state}`,
  checkOpen: 'لم تُنجز بعد',
  checkOpenBreak: 'لم تسجّل بعد',
  checkStayedClear: 'صمدت',
  checkSlipped: 'تعثّر',
  checkNotDone: 'لم تُنجز اليوم',
  checkDone: 'تمّت',
  checkMini: 'نسخة صغيرة',
  checkSkipped: 'راحة',
  checkHint: 'اضغط مطولًا لنسخة صغيرة، أو يوم راحة، أو لتسجيلها غير منجزة.',
  checkHintBreak: 'اضغط إن صمدت اليوم. اضغط مطولًا إن تعثّرت أو لتأخذ يوم راحة.',

  // Focus card
  focusBreakOverline: 'يوم جديد',
  focusBreakTitle: (name: string) => `غلبتك ${name}. اليوم يوم جديد.`,
  focusBreakFriction: (friction: string) => `صعّبها قليلًا اليوم: ${friction}.`,
  focusBreakNoFriction: 'ما الذي قد يجعلها أصعب قليلًا اليوم؟',
  focusOverline: 'لنعد إليها',
  focusTitle: (name: string) => `فاتتك ${name}. لنعد إليها اليوم.`,
  focusSmallVersion: (smallVersion: string) => `النسخة الصغيرة تُحسب: ${smallVersion}.`,
  focusSmallVersionDefault: 'النسخة الصغيرة تُحسب. ولو دقيقتين.',

  // Banners
  reviewOverline: 'المراجعة الأسبوعية',
  reviewTitle: 'خمس دقائق لتنظر إلى الوراء وتخطط للأسبوع',
  reviewStart: 'ابدأ',
  reviewHint: 'يفتح المراجعة الأسبوعية',
  suggestionOpen: 'افتح',
  suggestionHint: 'يفتح الاقتراح',

  // Dot strip
  dotsA11y: (done: number, counted: number) => `أيام منجزة: ${done} من ${counted}`,
  dotDone: 'تمّت',
  dotMini: 'نسخة صغيرة',
  dotMissed: 'فائت',
  dotRest: 'راحة',
  dotFuture: 'قادم',
};
