import { activeAnchor } from '@/engine/stacking';
import type { Habit } from '@/engine/types';
import { getT } from '@/i18n';

export interface IntentionSteps {
  /** "After …": the active anchor habit's name, else the free-text cue. */
  after: string | null;
  /** "I will …": the habit itself. */
  action: string;
  /** "Then …": the reward. */
  then: string | null;
  /** The after-step is another habit (stacked). */
  stacked: boolean;
}

/** Cue → habit → reward, or null when the habit has neither cue nor reward. */
export function intentionSteps(habit: Habit, habits: Habit[]): IntentionSteps | null {
  const anchor = activeAnchor(habit, habits);
  const after = anchor?.name ?? habit.cue?.trim() ?? null;
  const then = habit.reward?.trim() || null;
  if (!after && !then) return null;
  return {
    after: after || null,
    action: habit.name,
    then,
    stacked: anchor !== null,
  };
}

/** One line for a list row: "After Coffee". */
export function cueLine(habit: Habit, habits: Habit[]): string | null {
  const after = intentionSteps(habit, habits)?.after;
  return after ? getT().today.after(after) : null;
}
