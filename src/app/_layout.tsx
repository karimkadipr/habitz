import { Fraunces_400Regular, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { OverlayHost } from '@/components/sheet/OverlayHost';
import { Screen, Text } from '@/components/ui';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { pruneDismissals } from '@/db/repo';
import { startBackgroundWork } from '@/lib/backgroundTasks';
import { todayKey } from '@/lib/date';
import { fonts, type, useColors } from '@/theme';
import { useTodayRefresher } from '@/store/today';

SplashScreen.preventAutoHideAsync();

/** Routes drawn as a Keystone sheet: the route itself is see-through and still; the sheet moves. */
const sheetRoute = {
  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: { backgroundColor: 'transparent' },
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

  const colors = useColors();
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
    return (
      <Screen title="Something went wrong">
        <Text color="inkMuted">Could not open your local data: {dbError.message}</Text>
      </Screen>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, animation: 'ios_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen
          name="habit/[id]"
          options={{
            headerShown: true,
            headerShadowVisible: false,
            headerStyle: { backgroundColor: colors.bg },
            headerTintColor: colors.primary,
            headerBackTitle: 'Back',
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
  );
}
