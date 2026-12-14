import { Box, Button, Column, LazyColumn, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  paddingAll,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { TodayWidgetProps } from '@/lib/widgetData';
import { readWidgetProps } from '../../modules/widget-taps';

import type { WidgetBridge } from './types';

/**
 * Today's habits, each with a check circle in its own color. Tapping an open circle
 * fills it at once (the widget keeps the tick in its props) and the app logs it in the
 * background: see `modules/widget-taps` and the widget task in `backgroundTasks`.
 *
 * Runs in the widget runtime: no imports, hooks or outer values, so everything,
 * helpers included, lives inside this function.
 */
const TodayWidgetLayout = (props: TodayWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const dark = env.colorScheme === 'dark';
  const c = dark ? props.colors.dark : props.colors.light;
  const checked = props.checked ?? [];
  const isDone = (item: TodayWidgetProps['items'][number]) =>
    item.done || checked.includes(item.id);
  const done = Math.min(props.total, props.done + checked.length);
  // Props saved by an older version have no labels until the app redraws the widget.
  const labels = props.labels ?? {
    nothingPlanned: '',
    allDone: '',
    doneOf: [],
    countOf: [],
    done: '',
  };

  let headline = labels.doneOf[done];
  if (props.total === 0) headline = labels.nothingPlanned;
  else if (done >= props.total) headline = labels.allDone;

  const circle = (fg: string, filled: boolean) => (
    <Box contentAlignment="center" modifiers={[size(30, 30), cornerRadius(15), background(fg)]}>
      {filled ? (
        <Text color={c.onPrimary} style={{ fontSize: 16, fontWeight: 'bold' }}>
          ✓
        </Text>
      ) : (
        <Box modifiers={[size(25, 25), cornerRadius(13), background(c.bg)]} />
      )}
    </Box>
  );

  return (
    <Column modifiers={[fillMaxSize(), cornerRadius(24), background(c.bg), paddingAll(16)]}>
      <Text color={c.inkMuted} style={{ typography: 'labelMedium' }}>
        {props.dateLabel}
      </Text>
      <Text color={c.ink} style={{ typography: 'titleMedium' }}>
        {headline}
      </Text>
      <Spacer modifiers={[height(8)]} />
      <LazyColumn modifiers={[fillMaxWidth()]}>
        {props.items.map((item) => {
          const tint = dark ? item.tint.dark : item.tint.light;
          const itemDone = isDone(item);
          return (
            <Row
              key={item.id}
              verticalAlignment="center"
              modifiers={[fillMaxWidth(), padding(0, 5, 0, 5)]}
            >
              {itemDone ? (
                circle(tint.fg, true)
              ) : (
                <Button onClick={() => ({ checked: [...checked, item.id] })}>
                  {circle(tint.fg, false)}
                </Button>
              )}
              <Spacer modifiers={[width(12)]} />
              <Column>
                <Text
                  color={itemDone ? c.inkMuted : c.ink}
                  maxLines={2}
                  style={{ typography: 'titleSmall' }}
                >
                  {item.name}
                </Text>
                {item.line && !itemDone ? (
                  <Text color={c.inkMuted} maxLines={1} style={{ typography: 'bodySmall' }}>
                    {item.line}
                  </Text>
                ) : null}
              </Column>
            </Row>
          );
        })}
      </LazyColumn>
    </Column>
  );
};

const TodayWidget = createWidget<TodayWidgetProps>('TodayWidget', TodayWidgetLayout);
export default TodayWidget;

export const widgetBridge: WidgetBridge = {
  canCheckOff: true,
  push(timeline) {
    // No timelines on Android: show today; the app and the background refresh redraw it.
    if (timeline[0]) TodayWidget.updateSnapshot(timeline[0].props);
  },
  async readChecks() {
    const props = readWidgetProps('TodayWidget') as Partial<TodayWidgetProps> | null;
    return props?.date ? [{ date: props.date, checked: props.checked ?? [] }] : [];
  },
  // Taps reach the app through the widget task (modules/widget-taps), open or closed.
  onCheck: () => () => {},
};
