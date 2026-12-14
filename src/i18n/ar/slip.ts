import type { slip as source } from '../en/slip';

export const slip: typeof source = {
  sheetA11y: (name: string) => `سجّل تعثّرًا في ${name}`,
  title: 'ما الذي كنت تحتاجه في تلك اللحظة؟',
  message: 'التعثّر معلومة. معرفة الحاجة تساعدك على تلبيتها بطريقة أخرى.',
  ownWordsLabel: 'أو بكلماتك',
  ownWordsPlaceholder: 'استراحة من العمل',
  logIt: 'سجّل',
  cancel: 'إلغاء',
  commonNeeds: ['ملل', 'توتر', 'تعب', 'وحدة', 'تصرّف تلقائي', 'احتفال'],
};
