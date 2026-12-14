import { Children, type ReactNode } from 'react';
import { I18nManager, Pressable, StyleSheet, View } from 'react-native';

import { type ColorToken, radius, space, useColors } from '@/theme';

import { SymbolIcon, type SymbolName } from './SymbolIcon';
import { Text } from './Text';

/** Rows on one rounded surface, split by hairlines, like a settings group. */
export function ListGroup({ children }: { children: ReactNode }) {
  const colors = useColors();
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {rows.map((row, i) => (
        <View key={i}>
          {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
          {row}
        </View>
      ))}
    </View>
  );
}

type RowProps = {
  title: string;
  subtitle?: string;
  /** Trailing text, e.g. the current value. */
  value?: string;
  icon?: SymbolName;
  /** Icon tile tone. */
  iconTone?: 'neutral' | 'primary' | 'focus';
  tone?: 'default' | 'danger';
  onPress?: () => void;
  /** Trailing control (a switch). Replaces value and chevron. */
  trailing?: ReactNode;
  accessibilityHint?: string;
};

const ICON_TONES: Record<NonNullable<RowProps['iconTone']>, { bg: ColorToken; fg: ColorToken }> = {
  neutral: { bg: 'surfaceAlt', fg: 'ink' },
  primary: { bg: 'primarySoft', fg: 'primary' },
  focus: { bg: 'focusSoft', fg: 'focus' },
};

export function ListRow({
  title,
  subtitle,
  value,
  icon,
  iconTone = 'neutral',
  tone = 'default',
  onPress,
  trailing,
  accessibilityHint,
}: RowProps) {
  const colors = useColors();
  const danger = tone === 'danger';
  const iconColors = danger
    ? { bg: 'surfaceAlt' as const, fg: 'danger' as const }
    : ICON_TONES[iconTone];

  const content = (pressed: boolean) => (
    <View style={[styles.row, pressed && { backgroundColor: colors.surfaceAlt }]}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: colors[iconColors.bg] }]}>
          <SymbolIcon name={icon} size={18} color={colors[iconColors.fg]} />
        </View>
      ) : null}
      <View style={styles.text}>
        <Text variant="title" color={danger ? 'danger' : 'ink'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="label" color="inkMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ?? (
        <>
          {value ? (
            <Text variant="body" color="inkMuted" numberOfLines={1} style={styles.value}>
              {value}
            </Text>
          ) : null}
          {onPress && !danger ? (
            <View style={styles.chevron}>
              <SymbolIcon
                name={{ ios: 'chevron.right', android: 'chevron_right' }}
                size={18}
                color={colors.inkFaint}
              />
            </View>
          ) : null}
        </>
      )}
    </View>
  );

  if (!onPress) return content(false);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}, ${value}` : title}
      accessibilityHint={accessibilityHint ?? subtitle}
    >
      {({ pressed }) => content(pressed)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  divider: { height: StyleSheet.hairlineWidth, marginStart: space.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: space.xxs },
  value: { maxWidth: '45%' },
  /** Points forward: right in English and French, left in Arabic. */
  chevron: { transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] },
});
