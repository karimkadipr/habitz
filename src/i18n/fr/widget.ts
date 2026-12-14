import type { widget as source } from '../en/widget';

export const widget: typeof source = {
  dateFormat: 'EEE d MMM',
  stayClear: 'Tiens bon aujourd’hui',
  afterCue: (cue: string) => `Après ${cue}`,
  nothingPlanned: 'Rien de prévu aujourd’hui',
  allDone: 'Tout est fait pour aujourd’hui',
  doneOf: (done: number, total: number) => `Fait : ${done} sur ${total}`,
  countOf: (done: number, total: number) => `${done} sur ${total}`,
  done: 'Fait',
};
