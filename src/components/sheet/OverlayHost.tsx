import { type AndroidSymbol, type SFSymbol, SymbolView } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeOutUp, SlideInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';

import { Button, Text } from '@/components/ui';
import { useT } from '@/i18n';
import {
  closeSheet,
  hideToast,
  type SheetAction,
  type SheetSpec,
  sheetClosed,
  useOverlay,
} from '@/store/overlay';
import { radius, shadow, space, useColors } from '@/theme';

import { Sheet } from './Sheet';

/** Draws the sheet and toast from `@/store/overlay` above every screen. Mount once, at the root. */
export function OverlayHost() {
  const sheet = useOverlay((s) => s.sheet);
  const open = useOverlay((s) => s.open);
  const toastEntry = useOverlay((s) => s.toast);
  if (!sheet && !toastEntry) return null;

  const content = (
    <>
      {sheet ? (
        <Sheet
          key={sheet.id}
          open={open}
          dismissible={sheet.dismissible !== false}
          onRequestClose={() => closeSheet()}
          onClosed={sheetClosed}
          accessibilityLabel={sheet.title}
        >
          <SheetBody spec={sheet} />
        </Sheet>
      ) : null}
      {toastEntry ? <Toast key={toastEntry.id} {...toastEntry} /> : null}
    </>
  );

  // iOS shows modal screens in their own window: a full-window overlay stays on top of them.
  if (Platform.OS === 'ios') {
    return (
      <FullWindowOverlay>
        <GestureHandlerRootView style={StyleSheet.absoluteFill}>{content}</GestureHandlerRootView>
      </FullWindowOverlay>
    );
  }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {content}
    </View>
  );
}

/** Title block shared by every sheet, also the route sheets. */
export function SheetHeader({
  overline,
  title,
  message,
  leading,
}: Pick<SheetSpec, 'overline' | 'title' | 'message' | 'leading'>) {
  const text = (
    <View style={styles.headerText}>
      {overline ? (
        <Text variant="overline" color="inkMuted">
          {overline}
        </Text>
      ) : null}
      <Text variant="headline" accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
  return (
    <View style={styles.header}>
      {leading ? (
        <View style={styles.headerRow}>
          {leading}
          {text}
        </View>
      ) : (
        text
      )}
      {message ? <Text color="inkMuted">{message}</Text> : null}
    </View>
  );
}

function SheetBody({ spec }: { spec: SheetSpec }) {
  const t = useT();
  const run = (a: SheetAction) => closeSheet(a.onPress);

  if (spec.layout === 'list') {
    const cancel = spec.cancelLabel === undefined ? t.sheets.cancel : spec.cancelLabel;
    return (
      <View style={styles.body}>
        <SheetHeader {...spec} />
        <View style={styles.list}>
          {spec.actions.map((a) => (
            <ListRow key={a.label} action={a} onPress={() => run(a)} />
          ))}
        </View>
        {cancel ? <Button label={cancel} variant="ghost" block onPress={() => closeSheet()} /> : null}
      </View>
    );
  }

  return (
    <View style={styles.body}>
      <SheetHeader {...spec} />
      <View style={styles.buttons}>
        {spec.actions.map((a) => (
          <Button
            key={a.label}
            label={a.label}
            size="lg"
            block
            variant={a.tone ?? 'primary'}
            onPress={() => run(a)}
          />
        ))}
      </View>
    </View>
  );
}

function ListRow({ action, onPress }: { action: SheetAction; onPress: () => void }) {
  const colors = useColors();
  const danger = action.tone === 'danger';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={action.label}
      accessibilityHint={action.description}
      accessibilityState={{ selected: !!action.selected }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: action.selected
            ? colors.primarySoft
            : pressed
              ? colors.surfaceAlt
              : 'transparent',
        },
      ]}
    >
      {action.leading ? <View style={styles.leading}>{action.leading}</View> : null}
      <View style={styles.rowText}>
        <Text variant="title" color={danger ? 'danger' : 'ink'}>
          {action.label}
        </Text>
        {action.description ? (
          <Text variant="label" color="inkMuted">
            {action.description}
          </Text>
        ) : null}
      </View>
      {action.selected ? (
        <SymbolView
          name={{ ios: 'checkmark', android: 'check', web: 'check' }}
          size={20}
          tintColor={colors.primary}
        />
      ) : null}
    </Pressable>
  );
}

/** A rounded icon tile for list rows. */
export function SheetIcon({ ios, android }: { ios: SFSymbol; android: AndroidSymbol }) {
  const colors = useColors();
  return (
    <View style={[styles.iconTile, { backgroundColor: colors.surfaceAlt }]}>
      <SymbolView name={{ ios, android, web: android }} size={20} tintColor={colors.ink} />
    </View>
  );
}

function Toast({ message, tone }: { message: string; tone?: 'neutral' | 'success' }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={SlideInUp.springify().damping(20).stiffness(220)}
      exiting={FadeOutUp.duration(180)}
      style={[styles.toastWrap, { top: insets.top + space.sm }]}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={hideToast}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.toast, shadow.card, { backgroundColor: colors.ink }]}
      >
        <SymbolView
          name={
            tone === 'success'
              ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
              : { ios: 'info.circle.fill', android: 'info', web: 'info' }
          }
          size={20}
          tintColor={tone === 'success' ? colors.primarySoft : colors.bg}
        />
        <Text color="bg" style={styles.toastText}>
          {message}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.lg },
  header: { gap: space.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headerText: { flex: 1, gap: 2 },
  buttons: { gap: space.sm },
  list: { gap: space.xs, marginHorizontal: -space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
    borderRadius: radius.md,
  },
  leading: { width: 40, alignItems: 'center' },
  rowText: { flex: 1, gap: 2 },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastWrap: { position: 'absolute', start: space.lg, end: space.lg, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    maxWidth: 520,
  },
  toastText: { flexShrink: 1 },
});
