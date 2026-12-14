import { Button, HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  buttonStyle,
  containerBackground,
  font,
  foregroundStyle,
  labelStyle,
  lineLimit,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { addUserInteractionListener, createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { TodayWidgetProps } from '@/lib/widgetData';

import type { WidgetBridge } from './types';

/**
 * Runs in the widget extension, not the app: no imports, hooks or outer values.
 * Everything, colors included, comes in through props.
 */
const TodayWidgetLayout = (props: TodayWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const c = env.colorScheme === 'dark' ? props.colors.dark : props.colors.light;
  const small = env.widgetFamily === 'systemSmall';
  const checked = props.checked ?? [];
  const shown = props.items.filter((item) => !item.done).slice(0, small ? 1 : 3);
  const done = Math.min(props.total, props.done + checked.length);
  const allDone = props.total > 0 && done >= props.total;
  // Props saved by an older version have no labels until the app redraws the widget.
  const labels = props.labels ?? {
    nothingPlanned: '',
    allDone: '',
    doneOf: [],
    countOf: [],
    done: '',
  };

  return (
    <VStack
      alignment="leading"
      spacing={small ? 6 : 8}
      modifiers={[containerBackground(c.bg, 'widget'), widgetURL('habitz://')]}
    >
      <HStack>
        <Text
          modifiers={[
            font({ textStyle: 'caption', weight: 'semibold' }),
            foregroundStyle(c.inkMuted),
          ]}
        >
          {props.dateLabel}
        </Text>
        <Spacer />
        {props.total > 0 ? (
          <Text modifiers={[font({ textStyle: 'caption' }), foregroundStyle(c.inkMuted)]}>
            {labels.countOf[done]}
          </Text>
        ) : null}
      </HStack>

      {props.total === 0 ? (
        <Text
          modifiers={[font({ textStyle: 'headline', design: 'serif' }), foregroundStyle(c.ink)]}
        >
          {labels.nothingPlanned}
        </Text>
      ) : allDone || shown.length === 0 ? (
        <Text
          modifiers={[font({ textStyle: 'headline', design: 'serif' }), foregroundStyle(c.ink)]}
        >
          {labels.allDone}
        </Text>
      ) : (
        shown.map((item) => {
          const isChecked = checked.includes(item.id);
          return (
            <HStack key={item.id} spacing={8}>
              <VStack alignment="leading" spacing={1}>
                <Text
                  modifiers={[
                    font({ textStyle: 'subheadline', weight: 'semibold' }),
                    foregroundStyle(c.ink),
                    lineLimit(1),
                  ]}
                >
                  {item.name}
                </Text>
                {small || !item.line ? null : (
                  <Text
                    modifiers={[
                      font({ textStyle: 'caption' }),
                      foregroundStyle(c.inkMuted),
                      lineLimit(1),
                    ]}
                  >
                    {item.line}
                  </Text>
                )}
              </VStack>
              <Spacer />
              {isChecked ? (
                <Image systemName="checkmark.circle.fill" color={c.primary} />
              ) : (
                <Button
                  label={labels.done}
                  systemImage="checkmark.circle"
                  target={`check:${item.id}`}
                  onPress={() => ({ checked: [...checked, item.id] })}
                  modifiers={[labelStyle('iconOnly'), buttonStyle('plain'), tint(c.primary)]}
                />
              )}
            </HStack>
          );
        })
      )}
    </VStack>
  );
};

const TodayWidget = createWidget<TodayWidgetProps>('TodayWidget', TodayWidgetLayout);
export default TodayWidget;

export const widgetBridge: WidgetBridge = {
  canCheckOff: true,
  push(timeline) {
    TodayWidget.updateTimeline(timeline.map(({ date, props }) => ({ date, props })));
  },
  async readChecks() {
    const entries = await TodayWidget.getTimeline();
    return entries.map((e) => ({ date: e.props.date, checked: e.props.checked }));
  },
  onCheck(listener) {
    const sub = addUserInteractionListener((e) => {
      if (e.source !== 'TodayWidget' || !e.target?.startsWith('check:')) return;
      listener(e.target.slice('check:'.length));
    });
    return () => sub.remove();
  },
};
