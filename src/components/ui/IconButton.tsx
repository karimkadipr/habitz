import { Pressable, StyleSheet } from 'react-native';

import { hitSlop, useColors } from '@/theme';

import { SymbolIcon, type SymbolName } from './SymbolIcon';

type Props = {
  icon: SymbolName;
  accessibilityLabel: string;
  onPress: () => void;
  /** `soft`: tinted circle, for the main action of a screen. */
  tone?: 'soft' | 'plain';
  size?: number;
  disabled?: boolean;
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  tone = 'soft',
  size = 40,
  disabled,
}: Props) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hitSlop}
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: tone === 'soft' ? colors.primarySoft : 'transparent',
          opacity: disabled ? 0.3 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <SymbolIcon name={icon} size={Math.round(size * 0.55)} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
