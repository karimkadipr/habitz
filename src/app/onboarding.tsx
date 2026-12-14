import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, SymbolIcon, Text } from '@/components/ui';
import { updateSettings } from '@/db/repo';
import { type Locale, LOCALE_NAMES, LOCALES, useLocale, useT } from '@/i18n';
import { changeLanguage } from '@/lib/language';
import { ensureNotificationPermission } from '@/lib/notifications';
import { radius, space, useColors } from '@/theme';

type Step = 'language' | 'notifications' | 'how';
const STEPS: Step[] = ['language', 'notifications', 'how'];

/** 1. pick a language → 2. turn on notifications, knowing why → 3. how Habitz works. No habits yet. */
export default function OnboardingScreen() {
  const t = useT();
  const colors = useColors();
  const [step, setStep] = useState<Step>('language');
  const index = STEPS.indexOf(step);

  const finish = () => {
    updateSettings({ onboarded: true });
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={styles.progress}
          accessible
          accessibilityLabel={t.onboarding.step(index + 1, STEPS.length)}
        >
          {STEPS.map((s, i) => (
            <View
              key={s}
              style={[
                styles.progressStep,
                { backgroundColor: i <= index ? colors.primary : colors.surfaceAlt },
              ]}
            />
          ))}
        </View>

        {step === 'language' ? <LanguageStep onNext={() => setStep('notifications')} /> : null}
        {step === 'notifications' ? <NotificationsStep onNext={() => setStep('how')} /> : null}
        {step === 'how' ? <HowItWorksStep onDone={finish} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function LanguageStep({ onNext }: { onNext: () => void }) {
  const t = useT();
  const colors = useColors();
  const current = useLocale();

  // Switching to or from Arabic restarts the app (right-to-left layout); it reopens here.
  const choose = (locale: Locale) => {
    if (locale !== current) changeLanguage(locale);
  };

  return (
    <>
      <Intro title={t.onboarding.languageTitle} message={t.onboarding.languageMessage} />
      <View style={styles.block} accessibilityRole="radiogroup">
        {LOCALES.map((locale) => {
          const selected = locale === current;
          return (
            <Pressable
              key={locale}
              onPress={() => choose(locale)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text variant="title" style={styles.flex}>
                {LOCALE_NAMES[locale]}
              </Text>
              {selected ? (
                <SymbolIcon
                  name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
                  size={22}
                  color={colors.primary}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <Button label={t.onboarding.continue} size="lg" block onPress={onNext} />
    </>
  );
}

type Permission = 'unknown' | 'granted' | 'denied';

function NotificationsStep({ onNext }: { onNext: () => void }) {
  const t = useT();
  const colors = useColors();
  const [permission, setPermission] = useState<Permission>('unknown');

  useEffect(() => {
    Notifications.getPermissionsAsync().then((p) => {
      if (p.granted) setPermission('granted');
    });
  }, []);

  const enable = async () => {
    const granted = await ensureNotificationPermission();
    setPermission(granted ? 'granted' : 'denied');
    if (granted) onNext();
  };

  return (
    <>
      <Intro title={t.onboarding.notificationsTitle} message={t.onboarding.notificationsMessage} />
      <Card>
        <View style={styles.block}>
          {t.onboarding.notificationsReasons.map((reason) => (
            <View key={reason} style={styles.point}>
              <SymbolIcon
                name={{ ios: 'bell.fill', android: 'notifications' }}
                size={18}
                color={colors.primary}
              />
              <Text style={styles.flex}>{reason}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Text variant="label" color="inkMuted">
        {permission === 'denied' ? t.onboarding.notificationsOff : t.onboarding.notificationsPrivacy}
      </Text>
      <View style={styles.actions}>
        {permission === 'unknown' ? (
          <>
            <Button label={t.onboarding.enableNotifications} size="lg" block onPress={enable} />
            <Button label={t.onboarding.notNow} variant="ghost" block onPress={onNext} />
          </>
        ) : (
          <Button label={t.onboarding.continue} size="lg" block onPress={onNext} />
        )}
      </View>
    </>
  );
}

function HowItWorksStep({ onDone }: { onDone: () => void }) {
  const t = useT();
  return (
    <>
      <Intro title={t.onboarding.howTitle} message={t.onboarding.howMessage} />
      <View style={styles.block}>
        {t.onboarding.howPoints.map((p) => (
          <Card key={p.title}>
            <Text variant="title">{p.title}</Text>
            <Text color="inkMuted">{p.body}</Text>
          </Card>
        ))}
      </View>
      <Button label={t.onboarding.begin} size="lg" block onPress={onDone} />
    </>
  );
}

function Intro({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.intro}>
      <Text variant="display" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="statement" color="inkMuted">
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  progress: { flexDirection: 'row', gap: space.xs },
  progressStep: { flex: 1, height: 4, borderRadius: 2 },
  intro: { gap: space.md },
  block: { gap: space.md },
  actions: { gap: space.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
  point: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1 },
});
