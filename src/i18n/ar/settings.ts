import type { settings as source } from '../en/settings';
import { pluralAr } from '../plural';

const habitCount = (n: number) =>
  pluralAr(n, {
    one: 'عادة واحدة',
    two: 'عادتان',
    few: `${n} عادات`,
    many: `${n} عادة`,
    other: `${n} عادة`,
  });

const dayCount = (n: number) =>
  pluralAr(n, {
    one: 'يوم واحد',
    two: 'يومان',
    few: `${n} أيام`,
    many: `${n} يومًا`,
    other: `${n} يوم`,
  });

export const settings: typeof source = {
  title: 'الإعدادات',
  slots: {
    title: 'عدد العادات في وقت واحد',
    hint: 'كم عادة تعمل عليها في الوقت نفسه. كلما قلّ العدد سهُل الالتزام.',
    overLimit: (active: number) =>
      `لديك ${habitCount(active)} نشطة. لن يتغيّر شيء حتى تنقل بعضها إلى قائمة الانتظار.`,
  },
  lookBack: {
    title: 'نظرة إلى الوراء',
    insights: 'رؤى',
    insightsSubtitle: 'الانتظام حسب الأولوية، آخر 8 أسابيع',
    review: 'المراجعة الأسبوعية',
    reviewSubtitle: 'انظر إلى ما مضى، ثم خطّط للأسبوع القادم',
  },
  reminders: {
    title: 'التذكيرات',
    hint: 'تبدأ العادات الجديدة بهذا الوقت. يمكن لكل عادة أن يكون لها وقتها، ولا تصل التذكيرات إلا في الأيام المحددة لها.',
    none: 'بلا',
    otherTime: 'أو وقت آخر (نظام 24 ساعة)',
    otherTimeInvalid: 'اكتب الساعات:الدقائق، مثل 08:15.',
    applyToUnset: (time: string, n: number) => `استخدم ${time} مع ${habitCount(n)} بلا تذكير`,
    applied: (n: number, time: string) => `من الآن، ستذكّرك ${habitCount(n)} عند ${time}.`,
  },
  checkIn: {
    title: 'مراجعة المساء',
    hint: 'ملاحظة واحدة في المساء بأسماء العادات التي لم تُنجز بعد في ذلك اليوم. لا يصل شيء إذا أنجزتها كلها.',
    off: 'إيقاف',
    nudges: 'ذكّرني عندما أغيب',
    nudgesSubtitle: 'ملاحظة لطيفة بعد 3 و8 و15 يومًا دون فتح Habitz.',
  },
  appearance: {
    title: 'المظهر',
    system: 'تلقائي',
    light: 'فاتح',
    dark: 'داكن',
  },
  language: {
    title: 'اللغة',
    reopenTitle: 'اقتربنا',
    reopenMessage: 'أغلق Habitz وافتحه من جديد لإكمال تغيير اللغة.',
    ok: 'حسنًا',
  },
  data: {
    title: 'بياناتك',
    hint: 'كل شيء يبقى على هذا الهاتف. لا حساب ولا خوادم.',
    export: 'تصدير نسخة احتياطية',
    import: 'استيراد نسخة احتياطية',
    privacy: 'الخصوصية',
    deleteAll: 'حذف كل البيانات',
    exportFailed: 'تعذّر التصدير. حدث خطأ أثناء تجهيز الملف.',
    unreadable: 'تعذّرت قراءة هذا الملف.',
    importFailed: (reason: string) => `تعذّر الاستيراد. ${reason}`,
    importNothingChanged: 'تعذّر الاستيراد. لم يتغيّر شيء.',
    replaceTitle: 'استبدال كل ما على هذا الهاتف؟',
    replaceMessage: (fileName: string, habits: number, days: number) =>
      `${fileName}: ${habitCount(habits)} و${dayCount(days)} من الحضور. سيُستبدل ما على هذا الهاتف الآن.`,
    replace: 'استبدال',
    restored: 'تمت استعادة النسخة الاحتياطية. عادت عاداتك وسجلّك.',
    deleteTitle: 'حذف كل البيانات؟',
    deleteMessage:
      'ستُحذف كل عادة وكل يوم سجّلته من هذا الهاتف. صدّر نسخة أولًا إن أردت الاحتفاظ بها.',
    deleteConfirm: 'حذف كل شيء',
  },
  backupErrors: {
    notJson: 'هذا الملف ليس JSON صالحًا.',
    notHabitz: 'هذا ليس ملف تصدير من Habitz.',
    tooNew: 'هذا التصدير من إصدار أحدث من Habitz.',
    missingLists: 'التصدير لا يحتوي على العادات أو السجلات.',
    habitNotObject: (n: number) => `العادة ${n} ليست كائنًا.`,
    habitBadDays: (n: number) => `أيام جدول العادة ${n} غير صالحة.`,
    habitNoId: (n: number) => `العادة ${n} بلا معرّف.`,
    habitNoName: (n: number) => `العادة ${n} بلا اسم.`,
    habitNoPriority: (n: number) => `العادة ${n} بلا أولوية.`,
    habitBadState: (n: number) => `حالة العادة ${n} غير معروفة.`,
    habitNoCreated: (n: number) => `العادة ${n} بلا تاريخ إنشاء.`,
    duplicateId: 'عادتان تشتركان في المعرّف نفسه.',
    logBadDate: (n: number) => `تاريخ السجل ${n} غير صالح.`,
    logBadValue: (n: number) => `قيمة السجل ${n} غير معروفة.`,
  },
  share: {
    title: 'بيانات Habitz',
    dialogTitle: 'احفظ نسختك الاحتياطية من Habitz',
  },
  version: (v: string) => `Habitz ${v}`,
};
