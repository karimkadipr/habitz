import type { Habit, Suggestion } from '@/engine/types';
import { getT } from '@/i18n';

export interface SuggestionCopy {
  overline: string;
  title: string;
  message: string;
  primary: string;
  secondary: string;
}

/** Second person, short, no guilt. */
export function suggestionCopy(s: Suggestion, habit: Habit): SuggestionCopy {
  const t = getT().suggestions;
  if (habit.kind === 'break') {
    const friction = habit.environment?.find((e) => !e.done)?.text;
    if (s.kind === 'recover') {
      return {
        overline: t.breakRecoverOverline,
        title: t.breakRecoverTitle(habit.name),
        message: friction ? t.breakRecoverFriction(friction) : t.breakRecoverNoFriction,
        primary: t.gotIt,
        secondary: t.notNow,
      };
    }
    if (s.kind === 'unlock') {
      return {
        overline: t.unlockOverline,
        title: t.breakUnlockTitle(habit.name),
        message: t.breakUnlockMessage(habit.name),
        primary: t.startToday,
        secondary: t.notYet,
      };
    }
  }
  switch (s.kind) {
    case 'recover':
      return {
        overline: t.recoverOverline,
        title: t.recoverTitle(habit.name),
        message: habit.smallVersion ? t.recoverSmallVersion(habit.smallVersion) : t.recoverDefault,
        primary: t.didSmallVersion,
        secondary: t.notNow,
      };
    case 'unlock':
      return {
        overline: t.unlockOverline,
        title: t.unlockTitle(habit.name),
        message: t.unlockMessage(habit.name),
        primary: t.unlockPrimary(habit.name),
        secondary: t.notYet,
      };
    case 'waitingForStart':
      return {
        overline: t.waitingOverline,
        title: t.waitingTitle(habit.name),
        message: t.waitingMessage,
        primary: t.okay,
        secondary: t.close,
      };
  }
}
