import { and, eq, gt, isNull, ne } from 'drizzle-orm';
import { randomUUID } from 'expo-crypto';

import { reprioritize, sectionOrder } from '@/engine/rules';
import { validGoal } from '@/engine/health';
import type { DateKey, EnvironmentStep, HabitKind, HabitState, HealthMetric } from '@/engine/types';
import { DEFAULT_HABIT_ICON, type HabitIcon, isHabitIcon } from '@/lib/habitIcons';
import { DEFAULT_HABIT_COLOR, type HabitColor, isHabitColor } from '@/theme/habitColors';

import { db } from '../client';
import { habits } from '../schema';

/** A health link needs a build habit, a metric and a goal in range; otherwise none. */
function healthFields(input: HabitInput) {
  const m = input.kind !== 'break' ? input.healthMetric : null;
  return m && validGoal(m, input.healthGoal)
    ? { healthMetric: m, healthGoal: input.healthGoal }
    : { healthMetric: null, healthGoal: null };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface HabitInput {
  name: string;
  icon?: HabitIcon;
  color?: HabitColor;
  kind?: HabitKind;
  why?: string | null;
  /** Done by default on every scheduled day. */
  autoDone?: boolean;
  /** Stack after this habit ("After <anchor>, I will…"). */
  anchorId?: string | null;
  cue?: string | null;
  reward?: string | null;
  environment?: EnvironmentStep[];
  smallVersion?: string | null;
  bundle?: string | null;
  need?: string | null;
  costAmount?: number | null;
  costUnit?: string | null;
  healthMetric?: HealthMetric | null;
  healthGoal?: number | null;
  scheduleDays: number[];
  reminderTime?: string | null;
  plannedStart?: DateKey | null;
}

const clean = (s: string | null | undefined) => {
  const t = s?.trim();
  return t ? t : null;
};

function extraFields(input: HabitInput) {
  return {
    icon: isHabitIcon(input.icon) ? input.icon : DEFAULT_HABIT_ICON,
    color: isHabitColor(input.color) ? input.color : DEFAULT_HABIT_COLOR,
    kind: input.kind ?? 'build',
    autoDone: input.autoDone === true,
    environment: (input.environment ?? [])
      .map((e) => ({ text: e.text.trim(), done: e.done }))
      .filter((e) => e.text),
    smallVersion: clean(input.smallVersion),
    bundle: clean(input.bundle),
    need: clean(input.need),
    costAmount: input.costAmount && input.costAmount > 0 ? input.costAmount : null,
    costUnit: clean(input.costUnit),
    ...healthFields(input),
  };
}

/** Rewrite priorities to 1..n in section order (active → queue → paused). */
function normalizePriorities(tx: Tx) {
  const rows = tx
    .select({ id: habits.id, state: habits.state, priority: habits.priority })
    .from(habits)
    .all();
  for (const { id, priority } of reprioritize(sectionOrder(rows))) {
    tx.update(habits).set({ priority }).where(eq(habits.id, id)).run();
  }
  tx.update(habits).set({ priority: 0 }).where(eq(habits.state, 'archived')).run();
}

/** Fields to write when a habit enters a state. Activation starts a fresh history. */
function stateFields(state: HabitState, today: DateKey) {
  return state === 'active' ? { state, activatedAt: today } : { state };
}

export function createHabit(
  input: HabitInput,
  { state, today }: { state: 'active' | 'queued'; today: DateKey },
): string {
  const id = randomUUID();
  db.transaction((tx) => {
    tx.insert(habits)
      .values({
        id,
        name: input.name.trim(),
        why: clean(input.why),
        anchorId: input.anchorId ?? null,
        cue: clean(input.cue),
        reward: clean(input.reward),
        ...extraFields(input),
        // Lands at the end of its section; normalize renumbers.
        priority: Number.MAX_SAFE_INTEGER,
        scheduleDays: input.scheduleDays,
        reminderTime: input.reminderTime ?? null,
        plannedStart: input.plannedStart ?? null,
        createdAt: today,
        ...stateFields(state, today),
      })
      .run();
    normalizePriorities(tx);
  });
  return id;
}

export function updateHabit(id: string, input: HabitInput) {
  db.update(habits)
    .set({
      name: input.name.trim(),
      why: clean(input.why),
      anchorId: input.anchorId ?? null,
      cue: clean(input.cue),
      reward: clean(input.reward),
      ...extraFields(input),
      scheduleDays: input.scheduleDays,
      reminderTime: input.reminderTime ?? null,
      plannedStart: input.plannedStart ?? null,
    })
    .where(eq(habits.id, id))
    .run();
}

export function setHabitState(id: string, state: HabitState, today: DateKey) {
  db.transaction((tx) => {
    tx.update(habits).set(stateFields(state, today)).where(eq(habits.id, id)).run();
    normalizePriorities(tx);
  });
}

/**
 * Logging a day before the habit was activated means it was really running
 * then: move the start back so that day joins its history.
 */
export function backdateActivation(id: string, date: DateKey) {
  db.update(habits)
    .set({ activatedAt: date })
    .where(and(eq(habits.id, id), eq(habits.state, 'active'), gt(habits.activatedAt, date)))
    .run();
}

/**
 * Persist a new order. `ordered` is every non-archived habit, top to bottom,
 * with the state each one should have (dragging across sections changes state).
 */
export function reorderHabits(
  ordered: { id: string; state: HabitState; previousState: HabitState }[],
  today: DateKey,
) {
  db.transaction((tx) => {
    ordered.forEach(({ id, state, previousState }, i) => {
      tx.update(habits)
        .set({
          priority: i + 1,
          ...(state !== previousState ? stateFields(state, today) : {}),
        })
        .where(eq(habits.id, id))
        .run();
    });
    normalizePriorities(tx);
  });
}

export function deleteHabit(id: string) {
  db.transaction((tx) => {
    tx.delete(habits).where(eq(habits.id, id)).run();
    // Habits stacked after it stand on their own again.
    tx.update(habits).set({ anchorId: null }).where(eq(habits.anchorId, id)).run();
    normalizePriorities(tx);
  });
}

/** Tick an environment step on the detail screen. */
export function setEnvironment(id: string, environment: EnvironmentStep[]) {
  db.update(habits).set({ environment }).where(eq(habits.id, id)).run();
}

/** Give every habit without a reminder this time (archived ones are left alone). */
export function applyReminderToUnset(time: string): number {
  const result = db
    .update(habits)
    .set({ reminderTime: time })
    .where(and(isNull(habits.reminderTime), ne(habits.state, 'archived')))
    .run();
  return result.changes;
}
