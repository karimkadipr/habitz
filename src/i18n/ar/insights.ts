import type { insights as source } from '../en/insights';
import { pluralAr } from '../plural';

const weekCount = (n: number) =>
  pluralAr(n, {
    one: 'أسبوع واحد',
    two: 'أسبوعين',
    few: `${n} أسابيع`,
    many: `${n} أسبوعًا`,
    other: `${n} أسبوع`,
  });

const dayCount = (n: number) =>
  pluralAr(n, {
    one: 'يوم واحد',
    two: 'يومين',
    few: `${n} أيام`,
    many: `${n} يومًا`,
    other: `${n} يوم`,
  });

const voteCount = (n: number) =>
  pluralAr(n, {
    one: 'صوت واحد',
    two: 'صوتان',
    few: `${n} أصوات`,
    many: `${n} صوتًا`,
    other: `${n} صوت`,
  });

export const insights: typeof source = {
  title: 'رؤى',
  emptyTitle: 'لا شيء لعرضه بعد',
  emptyMessage: 'تظهر الرؤى عندما تكون لديك عادة نشطة.',
  consistencyTitle: (weeks: number) => `الانتظام، آخر ${weekCount(weeks)}`,
  consistencyHint: 'حسب الأولوية. العادات في الأعلى هي التي تستحق الحماية حين تزدحم الحياة.',
  valleyTitle: 'وادي خيبة الأمل',
  valleyHint:
    'الجهد يتراكم يومًا بعد يوم. والنتائج تتضاعف، لذا تبدو لأسابيع أصغر من العمل المبذول. هذه الفجوة طبيعية، وليست علامة على أن الأمر لا ينجح.',
  votesInDays: (votes: number, days: number) => `${voteCount(votes)} في ${dayCount(days)}`,
  pastValley: 'تجاوزت الوادي: من هنا تبدأ العادة بالتحوّل إلى شيء تلقائي.',
  keepVoting: (days: number) =>
    `تحتاج العادات نحو ${dayCount(days)} لتصبح تلقائية. واصل التصويت.`,
  illustration:
    'الجهد هو تسجيلاتك الحقيقية. أما خط النتائج فهو توضيح لفكرة التراكم، وليس قياسًا.',
};
