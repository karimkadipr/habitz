/**
 * Habit stacking (Plan 2): "After <anchor habit>, I will <habit>."
 * Pure functions: no React, no DB.
 *
 * - An anchor only counts while it is active. A paused or archived anchor
 *   leaves the stacked habit on its own (its free-text cue still applies).
 * - Chains are allowed (A → B → C) but never cycles.
 * - Break habits (stay clear of X) take no part: "after not scrolling" isn't a cue.
 */
import { isScheduled } from './rules';
import type { DateKey, Habit, Log } from './types';

type StackHabit = Pick<Habit, 'id' | 'anchorId' | 'state' | 'kind'>;

/** The anchor that currently applies, or null. */
export function activeAnchor<H extends StackHabit>(habit: H, habits: H[]): H | null {
  if (!habit.anchorId || habit.anchorId === habit.id || habit.kind === 'break') return null;
  const anchor = habits.find((h) => h.id === habit.anchorId);
  return anchor?.state === 'active' && anchor.kind !== 'break' ? anchor : null;
}

/** True when making `anchorId` the anchor of `habitId` would close a loop. */
export function wouldCycle(habitId: string, anchorId: string, habits: StackHabit[]): boolean {
  const byId = new Map(habits.map((h) => [h.id, h]));
  const seen = new Set<string>();
  for (let id: string | null | undefined = anchorId; id; id = byId.get(id)?.anchorId) {
    if (id === habitId) return true;
    if (seen.has(id)) return false; // an existing loop elsewhere; not ours to judge
    seen.add(id);
  }
  return false;
}

/** Habits `habitId` may be stacked after: not itself, not archived, no loops. */
export function anchorOptions<H extends StackHabit & { priority: number }>(
  habitId: string | null,
  habits: H[],
): H[] {
  return habits
    .filter((h) => h.id !== habitId && h.state !== 'archived' && h.kind !== 'break')
    .filter((h) => !habitId || !wouldCycle(habitId, h.id, habits))
    .sort((a, b) => a.priority - b.priority);
}

/**
 * Put each stacked habit straight after its anchor, keeping priority order
 * otherwise. Habits whose anchor isn't in the list stay where they are.
 */
export function stackOrder<H extends StackHabit>(list: H[]): H[] {
  const ids = new Set(list.map((h) => h.id));
  const anchorIn = (h: H) =>
    h.anchorId && h.anchorId !== h.id && ids.has(h.anchorId) ? h.anchorId : null;
  const children = new Map<string, H[]>();
  for (const h of list) {
    const a = anchorIn(h);
    if (a) children.set(a, [...(children.get(a) ?? []), h]);
  }

  const out: H[] = [];
  const placed = new Set<string>();
  const place = (h: H) => {
    if (placed.has(h.id)) return;
    placed.add(h.id);
    out.push(h);
    for (const c of children.get(h.id) ?? []) place(c);
  };
  for (const h of list) if (!anchorIn(h)) place(h);
  for (const h of list) place(h); // anything left sits in a loop: keep it visible
  return out;
}

/**
 * Habits to do right now: active, scheduled today, not logged yet, and their
 * active anchor was done (or a small version) today.
 */
export function upNext<H extends Habit>(habits: H[], logs: Log[], today: DateKey): H[] {
  const loggedToday = new Map(
    logs.filter((l) => l.date === today).map((l) => [l.habitId, l.value]),
  );
  const showedUp = (id: string) => ['done', 'mini'].includes(loggedToday.get(id) ?? '');
  return habits
    .filter((h) => h.state === 'active' && isScheduled(h, today) && !loggedToday.has(h.id))
    .filter((h) => {
      const anchor = activeAnchor(h, habits);
      return anchor !== null && showedUp(anchor.id);
    })
    .sort((a, b) => a.priority - b.priority);
}
