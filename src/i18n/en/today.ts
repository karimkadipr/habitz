import { plural } from '../plural';

export const today = {
  // Tabs
  tabToday: 'Today',
  tabHabits: 'Habits',
  tabSettings: 'Settings',

  // Screen
  title: 'Today',
  /** date-fns pattern for the eyebrow and "starting …" dates. */
  dateLine: 'EEEE, MMM d',
  doneOf: (done: number, total: number) => `${done} of ${total} done`,
  allDone: "That's everything for today.",
  nextUpStarting: (name: string, date: string) => `Next up: ${name}, starting ${date}.`,
  notScheduled: 'Not scheduled today',
  emptyTitle: 'Nothing active yet',
  emptyMessage: 'Add the habit that matters most. Pick an icon and a color, and start small.',
  emptyAction: 'Add a habit',

  // Cue lines
  upNextAfter: (anchor: string) => `Up next, after ${anchor}`,
  after: (cue: string) => `After ${cue}`,

  // Long-press sheet
  sheetOverline: 'Today',
  restDay: 'Rest day',
  restDayDescription: "Today won't count for or against you.",
  history: 'History and past days',
  historyDescription: 'See your streak and change earlier days.',
  iSlipped: 'I slipped',
  iSlippedDescription: 'Note what you were needing.',
  didSmallVersion: 'Did a small version',
  smallVersionStillCounts: (smallVersion: string) => `${smallVersion}. Still counts.`,
  smallVersionDescription: 'Still counts, and keeps the streak going.',
  notDoneToday: 'Not done today',
  notDoneDescription: "Missed its window. Tomorrow's a fresh start.",

  // Habit row
  restingToday: 'Resting today',
  stayedClearToday: 'Stayed clear today',
  slippedWithNote: (note: string) => `Slipped · ${note}`,
  slippedToday: 'Slipped today',
  stayClearToday: 'Stay clear today',
  breakingChip: 'Breaking',
  /** "12-day streak": short enough to sit after the dots. */
  streak: (n: number) => `${n}-day streak`,
  streakA11y: (n: number, isBreak: boolean) =>
    `${n} ${isBreak ? 'clear ' : ''}${plural(n, 'day', 'days')} in a row`,

  // Check button
  checkLabel: (name: string, state: string) => `${name}: ${state}`,
  checkOpen: 'not done yet',
  checkOpenBreak: 'not checked in yet',
  checkStayedClear: 'stayed clear',
  checkSlipped: 'slipped',
  checkNotDone: 'not done today',
  checkDone: 'done',
  checkMini: 'mini',
  checkSkipped: 'skipped',
  checkHint: 'Long press for a small version, a rest day, or to mark it not done.',
  checkHintBreak: 'Tap if you stayed clear today. Long press if you slipped or to rest today.',

  // Focus card
  focusBreakOverline: 'A fresh day',
  focusBreakTitle: (name: string) => `${name} got you. Today is a fresh day.`,
  focusBreakFriction: (friction: string) => `Make it a little harder today: ${friction}.`,
  focusBreakNoFriction: 'What could make it a little harder today?',
  focusOverline: 'Bring it back',
  focusTitle: (name: string) => `${name} slipped. Let's bring it back today.`,
  focusSmallVersion: (smallVersion: string) => `A small version counts: ${smallVersion}.`,
  focusSmallVersionDefault: 'A small version counts. Even two minutes.',

  // Banners
  reviewOverline: 'Weekly review',
  reviewTitle: 'Five minutes to look back and plan the week',
  reviewStart: 'Start',
  reviewHint: 'Opens the weekly review',
  suggestionOpen: 'Open',
  suggestionHint: 'Opens the suggestion',

  // Dot strip
  dotsA11y: (done: number, counted: number) => `${done} of ${counted} days done`,
  dotDone: 'done',
  dotMini: 'small version',
  dotMissed: 'missed',
  dotRest: 'rest',
  dotFuture: 'upcoming',
};
