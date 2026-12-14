export const widget = {
  /** date-fns pattern for the date at the top. */
  dateFormat: 'EEE, MMM d',
  stayClear: 'Stay clear today',
  afterCue: (cue: string) => `After ${cue}`,
  nothingPlanned: 'Nothing planned today',
  allDone: 'All done for today',
  /** Headline while some are open (Android). */
  doneOf: (done: number, total: number) => `${done} of ${total} done`,
  /** Short count beside the date (iPhone). */
  countOf: (done: number, total: number) => `${done} of ${total}`,
  /** Label of the check button (read by VoiceOver). */
  done: 'Done',
};
