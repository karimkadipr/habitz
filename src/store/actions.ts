import * as Haptics from 'expo-haptics';

import { setHabitState, setLog } from '@/db/repo';
import type { DateKey, Habit, Suggestion } from '@/engine/types';

/** Say yes to a suggestion. Shared by the suggestion sheet and the weekly review. */
export function acceptSuggestion(s: Suggestion, habit: Habit, today: DateKey) {
  switch (s.kind) {
    case 'recover':
      // Staying clear can only be logged at the end of the day; for a break habit
      // "Got it" just closes the sheet.
      if (habit.kind === 'break') break;
      setLog(habit.id, today, 'mini');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case 'unlock':
      setHabitState(habit.id, 'active', today);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      break;
    case 'waitingForStart':
      break;
  }
}
