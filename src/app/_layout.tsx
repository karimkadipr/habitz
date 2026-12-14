import { Fraunces_400Regular, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { I18nManager } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { OverlayHost } from '@/components/sheet/OverlayHost';
import { Screen, Text } from '@/components/ui';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { pruneDismissals } from '@/db/repo';
import { getMessages, LocaleContext, resolveLocale } from '@/i18n';
import { startBackgroundWork } from '@/lib/backgroundTasks';
import { keepDirectionInStep, useAppLocale } from '@/lib/language';
import { todayKey } from '@/lib/date';
import { fonts, type, useColors } from '@/theme';
import { useTodayRefresher } from '@/store/today';

SplashScreen.preventAutoHideAsync();

/** The app-wide layout direction (right to left for Arabic), as set at launch. */
function layoutDirection(): 'rtl' | 'ltr' {
  return I18nManager.isRTL ? 'rtl' : 'ltr';
}

/** Routes drawn as a Keystone sheet: the route itself is see-through and still; the sheet moves. */
const sheetRoute = {
  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: { backgroundColor: 'transparent', direction: layoutDirection() },
} as const;

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Fraunces_400Regular,
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const { success: dbReady, error: dbError } = useMigrations(db, migrations);
  const ready = fontsLoaded && (dbReady || !!dbError);

  useTodayRefresher();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
    if (dbReady) pruneDismissals(todayKey());
  }, [ready, dbReady]);

  // Reminder buttons and the periodic refresh need the database.
  useEffect(() => {
    if (dbReady) return startBackgroundWork();
  }, [dbReady]);

  if (!ready) return null;

  if (dbError) {
    // The saved language lives in the database we could not open: use the phone's.
    const t = getMessages(resolveLocale(null));
    return (
      <Screen title={t.app.errorTitle}>
        <Text color="inkMuted">{t.app.dbError(dbError.message)}</Text>
      </Screen>
    );
  }

  return <AppStack />;
}

/** Everything after fonts and data are ready, in the user's language. */
function AppStack() {
  const colors = useColors();
  const locale = useAppLocale();
  const t = getMessages(locale);

  // Arabic reads right to left: keep the layout direction in step from the next launch on.
  useEffect(() => keepDirectionInStep(locale), [locale]);

  return (
    <LocaleContext.Provider value={locale}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'ios_from_right',
            // Modal screens don't inherit right to left (Arabic) on Android: set it on every screen.
            contentStyle: { direction: layoutDirection() },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen
            name="habit/[id]"
            options={{
              headerShown: true,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.primary,
              headerBackTitle: t.app.back,
            }}
          />
          <Stack.Screen
            name="habit/edit"
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
              headerShown: true,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTitleStyle: {
                fontFamily: fonts.sansSemiBold,
                fontSize: type.title.fontSize,
                color: colors.ink,
              },
              headerTintColor: colors.primary,
            }}
          />
          <Stack.Screen
            name="insights"
            options={{
              headerShown: true,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTitleStyle: {
                fontFamily: fonts.sansSemiBold,
                fontSize: type.title.fontSize,
                color: colors.ink,
              },
              headerTintColor: colors.primary,
            }}
          />
          <Stack.Screen
            name="privacy"
            options={{
              headerShown: true,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTitleStyle: {
                fontFamily: fonts.sansSemiBold,
                fontSize: type.title.fontSize,
                color: colors.ink,
              },
              headerTintColor: colors.primary,
            }}
          />
          <Stack.Screen
            name="review"
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
              headerShown: true,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerTitleStyle: {
                fontFamily: fonts.sansSemiBold,
                fontSize: type.title.fontSize,
                color: colors.ink,
              },
              headerTintColor: colors.primary,
            }}
          />
          <Stack.Screen name="suggestion" options={sheetRoute} />
          <Stack.Screen name="slip" options={sheetRoute} />
          <Stack.Screen name="dev/components" options={{ headerShown: true, title: 'Gallery' }} />
        </Stack>
        <OverlayHost />
      </GestureHandlerRootView>
    </LocaleContext.Provider>
  );
}
