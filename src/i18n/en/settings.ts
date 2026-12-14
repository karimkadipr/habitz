import { plural } from '../plural';

const habitCount = (n: number) => `${n} ${plural(n, 'habit', 'habits')}`;

export const settings = {
  title: 'Settings',
  slots: {
    title: 'Habits at a time',
    hint: 'How many habits you work on at once. Fewer is easier to keep up.',
    overLimit: (active: number) =>
      `You have ${active} active. Nothing changes until you move some to the queue.`,
  },
  lookBack: {
    title: 'Look back',
    insights: 'Insights',
    insightsSubtitle: 'Consistency by priority, last 8 weeks',
    review: 'Weekly review',
    reviewSubtitle: 'Look back, then plan the next week',
  },
  reminders: {
    title: 'Reminders',
    hint: "New habits start with this time. Each habit can still have its own, and reminders only come on the days it's scheduled.",
    none: 'None',
    otherTime: 'Or another time (24h)',
    otherTimeInvalid: 'Use hours:minutes, like 08:15.',
    applyToUnset: (time: string, n: number) => `Use ${time} for ${habitCount(n)} without one`,
    applied: (n: number, time: string) => `${habitCount(n)} will now remind you at ${time}.`,
  },
  checkIn: {
    title: 'Evening check-in',
    hint: "One note in the evening naming the habits still open that day. Nothing comes if they're all done.",
    off: 'Off',
    nudges: "Nudge me when I'm away",
    nudgesSubtitle: 'A gentle note after 3, 8 and 15 days without opening Habitz.',
  },
  appearance: {
    title: 'Appearance',
    system: 'Automatic',
    light: 'Light',
    dark: 'Dark',
  },
  language: {
    title: 'Language',
    reopenTitle: 'Almost there',
    reopenMessage: 'Close Habitz and open it again to finish switching language.',
    ok: 'OK',
  },
  data: {
    title: 'Your data',
    hint: 'Everything stays on this phone. No account, no servers.',
    export: 'Export a backup',
    import: 'Import a backup',
    privacy: 'Privacy',
    deleteAll: 'Delete all data',
    exportFailed: 'Could not export. Something went wrong while preparing the file.',
    unreadable: 'Could not read that file.',
    importFailed: (reason: string) => `Could not import. ${reason}`,
    importNothingChanged: 'Could not import. Nothing was changed.',
    replaceTitle: 'Replace everything on this phone?',
    replaceMessage: (fileName: string, habits: number, days: number) =>
      `${fileName}: ${habits} habits, ${days} days shown up. What's on this phone now will be replaced.`,
    replace: 'Replace',
    restored: 'Backup restored. Your habits and history are back.',
    deleteTitle: 'Delete all data?',
    deleteMessage:
      'Every habit and every day you logged will be removed from this phone. Export first if you want a copy.',
    deleteConfirm: 'Delete everything',
  },
  /** Reasons an import file is refused. */
  backupErrors: {
    notJson: "This file isn't valid JSON.",
    notHabitz: "This isn't a Habitz export.",
    tooNew: 'This export comes from a newer version of Habitz.',
    missingLists: 'The export is missing habits or logs.',
    habitNotObject: (n: number) => `Habit ${n} is not an object.`,
    habitBadDays: (n: number) => `Habit ${n} has invalid schedule days.`,
    habitNoId: (n: number) => `Habit ${n} has no id.`,
    habitNoName: (n: number) => `Habit ${n} has no name.`,
    habitNoPriority: (n: number) => `Habit ${n} has no priority.`,
    habitBadState: (n: number) => `Habit ${n} has an unknown state.`,
    habitNoCreated: (n: number) => `Habit ${n} has no creation date.`,
    duplicateId: 'Two habits share the same id.',
    logBadDate: (n: number) => `Log ${n} has an invalid date.`,
    logBadValue: (n: number) => `Log ${n} has an unknown value.`,
  },
  share: {
    title: 'Habitz data',
    dialogTitle: 'Save your Habitz backup',
  },
  version: (v: string) => `Habitz ${v}`,
};
