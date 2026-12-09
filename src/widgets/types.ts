import type { TodayWidgetProps } from '@/lib/widgetData';

/** What the app needs from the home-screen widget, per platform. */
export interface WidgetBridge {
  /** False where a tap on the widget can't reach the app reliably (Android, web). */
  canCheckOff: boolean;
  /** Show these days; each entry takes over at its date. */
  push(timeline: { date: Date; props: TodayWidgetProps }[]): void;
  /** Ticks stored by the widget itself, per day, to write back into SQLite. */
  readChecks(): Promise<Pick<TodayWidgetProps, 'date' | 'checked'>[]>;
  /** Taps while the app is running. Returns an unsubscribe function. */
  onCheck(listener: (habitId: string) => void): () => void;
}
