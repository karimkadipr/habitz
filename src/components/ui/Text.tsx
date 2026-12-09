import { Text as RNText, type TextProps } from 'react-native';

import { type ColorToken, type TypeVariant, type as typeScale, useColors } from '@/theme';

type Props = TextProps & {
  variant?: TypeVariant;
  color?: ColorToken;
};

export function Text({ variant = 'body', color = 'ink', style, ...rest }: Props) {
  const colors = useColors();
  return <RNText style={[typeScale[variant], { color: colors[color] }, style]} {...rest} />;
}
