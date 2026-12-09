import { type AndroidSymbol, type SFSymbol, SymbolView } from 'expo-symbols';

export type SymbolName = { ios: SFSymbol; android: AndroidSymbol };

/** An SF Symbol on iPhone, a Material Symbol on Android and web. Decorative. */
export function SymbolIcon({
  name,
  size = 20,
  color,
}: {
  name: SymbolName;
  size?: number;
  color: string;
}) {
  return (
    <SymbolView
      name={{ ios: name.ios, android: name.android, web: name.android }}
      size={size}
      tintColor={color}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
