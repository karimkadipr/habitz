import type { Habit, Suggestion } from '@/engine/types';

export interface SuggestionCopy {
  overline: string;
  title: string;
  message: string;
  primary: string;
  secondary: string;
}

/** Second person, short, no guilt. */
export function suggestionCopy(s: Suggestion, habit: Habit): SuggestionCopy {
  if (habit.kind === 'break') {
    const friction = habit.environment?.find((e) => !e.done)?.text;
    if (s.kind === 'recover') {
      return {
        overline: 'A fresh day',
        title: `${habit.name} got you. That's okay.`,
        message: friction
          ? `One slip changes nothing. Make it harder today: ${friction}.`
          : 'One slip changes nothing. What could make it a little harder today?',
        primary: 'Got it',
        secondary: 'Not now',
      };
    }
    if (s.kind === 'unlock') {
      return {
        overline: 'Ready for more',
        title: `Time to take on ${habit.name}?`,
        message: `Everything you're working on is steady. Next in line: staying clear of ${habit.name}.`,
        primary: 'Start today',
        secondary: 'Not yet',
      };
    }
  }
  switch (s.kind) {
    case 'recover':
      return {
        overline: 'Bring it back',
        title: `${habit.name} slipped. That's okay.`,
        message:
          'Missing once is an accident. Today, a small version is enough: two minutes counts.',
        primary: 'Did a small version',
        secondary: 'Not now',
      };
    case 'unlock':
      return {
        overline: 'Ready for more',
        title: `Time to start ${habit.name}?`,
        message: `Everything you're working on is steady. ${habit.name} is next in line. Start small.`,
        primary: `Start ${habit.name} today`,
        secondary: 'Not yet',
      };
    case 'waitingForStart':
      return {
        overline: 'Next up',
        title: `${habit.name} is next`,
        message: 'It starts on its planned date.',
        primary: 'Okay',
        secondary: 'Close',
      };
  }
}
