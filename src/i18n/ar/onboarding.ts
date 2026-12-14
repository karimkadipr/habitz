import type { onboarding as source } from '../en/onboarding';

export const onboarding: typeof source = {
  step: (n, total) => `الخطوة ${n} من ${total}`,
  continue: 'متابعة',
  languageTitle: 'اختر لغتك',
  languageMessage: 'يمكنك تغييرها لاحقًا من الإعدادات.',
  notificationsTitle: 'تذكير لطيف، متى أردت',
  notificationsMessage: 'يعمل Habitz بشكل أفضل مع الإشعارات. من خلالها يمكنه:',
  notificationsReasons: [
    'تذكيرك بكل عادة في الوقت الذي تختاره',
    'الاطمئنان عليك مساءً إن بقي شيء لم يُنجز',
    'تسجيل العادة مباشرة من الإشعار',
  ],
  notificationsPrivacy: 'كل شيء يبقى على هاتفك. بلا حساب وبلا إعلانات.',
  enableNotifications: 'تفعيل الإشعارات',
  notificationsOn: 'الإشعارات مفعّلة',
  notificationsOff: 'الإشعارات متوقفة. يمكنك تفعيلها لاحقًا من إعدادات الهاتف.',
  notNow: 'ليس الآن',
  howTitle: 'ابدأ صغيرًا.',
  howMessage: 'أفكار بسيطة يقوم عليها Habitz:',
  howPoints: [
    {
      title: 'عادة واحدة في كل مرة',
      body: 'أضف العادة الأهم. تنتظر التالية حتى تثبت هذه.',
    },
    {
      title: 'دقيقتان تكفيان',
      body: 'يوم مزدحم؟ قم بنسخة صغيرة، مثل قراءة صفحة واحدة. ستُحتسب.',
    },
    {
      title: 'لا تفوّتها مرتين',
      body: 'التفويت مرة واحدة مجرد صدفة. يساعدك Habitz على العودة في اليوم التالي.',
    },
  ],
  begin: 'لنبدأ',
};
