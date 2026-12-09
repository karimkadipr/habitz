import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { type ColorToken, radius, space, useColors } from '@/theme';

import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerText';
export type ButtonSize = 'md' | 'lg';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  /** Stretch to the parent's width. */
  block?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
};

const variantColors: Record<
  ButtonVariant,
  { bg: ColorToken | null; fg: ColorToken; border?: ColorToken }
> = {
  primary: { bg: 'primary', fg: 'onPrimary' },
  secondary: { bg: 'surface', fg: 'ink', border: 'border' },
  ghost: { bg: null, fg: 'primary' },
  danger: { bg: 'danger', fg: 'onPrimary' },
  /** A quiet destructive action, e.g. under a Save button. */
  dangerText: { bg: null, fg: 'danger' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  loading,
  block,
  style,
  accessibilityHint,
}: Props) {
  const colors = useColors();
  const v = variantColors[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' ? styles.lg : styles.md,
        block && styles.block,
        {
          backgroundColor: v.bg ? colors[v.bg] : 'transparent',
          borderColor: v.border ? colors[v.border] : 'transparent',
          opacity: inactive ? 0.45 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[v.fg]} />
      ) : (
        <Text variant={size === 'lg' ? 'title' : 'button'} color={v.fg}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  md: { minHeight: 44, paddingHorizontal: space.lg + space.xs },
  lg: { minHeight: 54, paddingHorizontal: space.xl },
  block: { alignSelf: 'stretch' },
});
