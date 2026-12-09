import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { radius, space, type as typeScale, useColors, useIsDark } from '@/theme';

import { Text } from './Text';

type Props = Omit<TextInputProps, 'style'> & {
  label?: string;
  hint?: string;
  /** Use the serif "statement" style, e.g. for the "why" sentence. */
  serif?: boolean;
};

export function TextField({ label, hint, serif, multiline, onFocus, onBlur, ...rest }: Props) {
  const colors = useColors();
  const dark = useIsDark();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      {label ? (
        <Text variant="label" color="inkMuted">
          {label}
        </Text>
      ) : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.inkFaint}
        keyboardAppearance={dark ? 'dark' : 'light'}
        selectionColor={colors.primary}
        multiline={multiline}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          serif ? typeScale.statement : typeScale.body,
          styles.input,
          multiline && styles.multiline,
          {
            color: colors.ink,
            backgroundColor: colors.surface,
            borderColor: focused ? colors.primary : colors.border,
          },
        ]}
        {...rest}
      />
      {hint ? (
        <Text variant="label" color="inkFaint">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs + 2 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
});
