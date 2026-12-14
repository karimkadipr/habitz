/** Pure domain types for the rules engine (no React, no DB imports). */
export type HabitState = 'queued' | 'active' | 'paused' | 'archived';
export type LogValue = 'done' | 'mini' | 'missed' | 'skipped';
export type DateKey = string; // 'YYYY-MM-DD'
/** build = do it. break = stay clear of it: 'done' means stayed clear, 'missed' means slipped. */
export type HabitKind = 'build' | 'break';
export interface EnvironmentStep {
  text: string;
  done: boolean;
}

/** Health data that can check a habit off on its own (Plan 2). */
export type HealthMetric = 'steps' | 'mindfulMinutes' | 'exerciseMinutes' | 'sleepHours';

export interface Habit {
  id: string;
  name: string;
  /** Default 'build'. */
  kind?: HabitKind;
  why?: string | null;
  /** Counts as done on every scheduled day unless marked otherwise. */
  autoDone?: boolean;
  /** Plan 2 habit stacking: "After <anchor>, I will…". Another habit's id. */
  anchorId?: string | null;
  /** Free-text cue when there's no anchor habit, e.g. 'I pour my coffee'. */
  cue?: string | null;
  /** What follows the habit, e.g. 'a slow coffee on the balcony'. */
  reward?: string | null;
  /** Make it easy (build) or make it hard (break): one-off setup steps. */
  environment?: EnvironmentStep[];
  /** The 2-minute version, e.g. 'Read one page'. Optional. */
  smallVersion?: string | null;
  /** Temptation bundling: 'Only listen to my podcast while I walk'. */
  bundle?: string | null;
  /** Break mode: what need the habit is filling. */
  need?: string | null;
  /** Break mode: what one slip costs, e.g. 6 '€'. */
  costAmount?: number | null;
  costUnit?: string | null;
  /** Build habits only: checked off when this health total reaches `healthGoal` today. */
  healthMetric?: HealthMetric | null;
  healthGoal?: number | null;
  priority: number; // 1 = highest
  state: HabitState;
  scheduleDays: number[]; // 0-6, 0 = Sunday
  plannedStart?: DateKey | null;
  activatedAt?: DateKey | null;
}

export interface Log {
  habitId: string;
  date: DateKey;
  value: LogValue;
  /** Break mode: the need behind a slip. */
  note?: string | null;
  /** Filled in by withAutoDone, never stored. */
  auto?: boolean;
}

/** How one calendar day is drawn in a DotStrip / Heatmap. */
export type DayMark = 'done' | 'mini' | 'missed' | 'rest' | 'future';

export type Suggestion =
  | { kind: 'recover'; habitId: string }
  | { kind: 'unlock'; habitId: string }
  | { kind: 'waitingForStart'; habitId: string; startsOn: DateKey };
