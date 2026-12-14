import type { widget as source } from '../en/widget';

export const widget: typeof source = {
  dateFormat: 'EEE، d MMM',
  stayClear: 'ابتعد عنها اليوم',
  afterCue: (cue: string) => `بعد ${cue}`,
  nothingPlanned: 'لا شيء مخطط له اليوم',
  allDone: 'أنجزت كل شيء لليوم',
  doneOf: (done: number, total: number) => `تمّ ${done} من ${total}`,
  countOf: (done: number, total: number) => `${done} من ${total}`,
  done: 'تمّ',
};
