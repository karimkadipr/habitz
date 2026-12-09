import type { Habit, HabitState } from '@/engine/types';

/** Rows of the Habits screen's draggable list: two headers and the habits under them. */
export type ListItem<H extends Pick<Habit, 'id' | 'state'>> =
  | { kind: 'header'; section: 'active' | 'queued'; key: string }
  | { kind: 'habit'; habit: H; key: string };

export function buildItems<H extends Pick<Habit, 'id' | 'state' | 'priority'>>(
  habits: H[],
): ListItem<H>[] {
  const sorted = [...habits].sort((a, b) => a.priority - b.priority);
  const row = (habit: H): ListItem<H> => ({ kind: 'habit', habit, key: habit.id });
  return [
    { kind: 'header', section: 'active', key: 'h-active' },
    ...sorted.filter((h) => h.state === 'active').map(row),
    { kind: 'header', section: 'queued', key: 'h-queued' },
    ...sorted.filter((h) => h.state === 'queued').map(row),
  ];
}

export type DropResult =
  | { ok: true; ordered: { id: string; state: HabitState; previousState: HabitState }[] }
  | { ok: false; reason: 'noSlot' | 'noop' };

/**
 * After a drag, read the list top to bottom: every habit above the Queue
 * header is active, every habit below it is queued.
 */
export function readDrop<H extends Pick<Habit, 'id' | 'state'>>(
  items: ListItem<H>[],
  maxActive: number,
): DropResult {
  let section: 'active' | 'queued' = 'active';
  const ordered: { id: string; state: HabitState; previousState: HabitState }[] = [];
  for (const item of items) {
    if (item.kind === 'header') section = item.section;
    else ordered.push({ id: item.habit.id, state: section, previousState: item.habit.state });
  }

  const activeCount = ordered.filter((o) => o.state === 'active').length;
  const promoted = ordered.some((o) => o.state === 'active' && o.previousState !== 'active');
  if (promoted && activeCount > maxActive) return { ok: false, reason: 'noSlot' };
  return { ok: true, ordered };
}
