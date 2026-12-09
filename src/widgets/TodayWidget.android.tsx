import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { TodayWidgetProps } from '@/lib/widgetData';

import type { WidgetBridge } from './types';

/**
 * Read-only on Android: expo-widgets can't tell a closed app about a tap there, and
 * the app can't read the widget's stored props back, so a check-off could be lost.
 * Runs in the widget runtime: no imports, hooks or outer values.
 */
const TodayWidgetLayout = (props: TodayWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const c = env.colorScheme === 'dark' ? props.colors.dark : props.colors.light;
  const allDone = props.total > 0 && props.done >= props.total;

  return (
    <Column
      verticalArrangement={{ spacedBy: 6 }}
      modifiers={[fillMaxSize(), background(c.bg), paddingAll(14)]}
    >
      <Text color={c.inkMuted} style={{ typography: 'labelMedium' }}>
        {props.total > 0 ? `${props.dateLabel} · ${props.done} of ${props.total}` : props.dateLabel}
      </Text>
      {props.total === 0 ? (
        <Text color={c.ink} style={{ typography: 'titleMedium' }}>
          Nothing planned today
        </Text>
      ) : allDone || props.items.length === 0 ? (
        <Text color={c.ink} style={{ typography: 'titleMedium' }}>
          All done for today
        </Text>
      ) : (
        props.items.map((item) => (
          <Column key={item.id}>
            <Text color={c.ink} maxLines={1} style={{ typography: 'titleSmall' }}>
              {item.name}
            </Text>
            {item.line ? (
              <Text color={c.inkMuted} maxLines={1} style={{ typography: 'bodySmall' }}>
                {item.line}
              </Text>
            ) : null}
          </Column>
        ))
      )}
    </Column>
  );
};

const TodayWidget = createWidget<TodayWidgetProps>('TodayWidget', TodayWidgetLayout);
export default TodayWidget;

export const widgetBridge: WidgetBridge = {
  canCheckOff: false,
  push(timeline) {
    // No timelines on Android: show today; the app refreshes it on every open.
    if (timeline[0]) TodayWidget.updateSnapshot(timeline[0].props);
  },
  readChecks: async () => [],
  onCheck: () => () => {},
};
