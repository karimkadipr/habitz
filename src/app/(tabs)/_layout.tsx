import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useEffect } from 'react';
import { Appearance } from 'react-native';

import { isFirstLaunch } from '@/db/repo';
import { useT } from '@/i18n';
import { useHealthSync } from '@/lib/healthSync';
import { useReminderSync } from '@/lib/notifications';
import { useWidgetSync } from '@/lib/widgetSync';
import { useKeystone } from '@/store/useKeystone';
import { useColors } from '@/theme';

export default function TabsLayout() {
  const colors = useColors();
  const t = useT();
  const data = useKeystone();
  useReminderSync(data, data.loaded);
  useWidgetSync(data, data.loaded);
  useHealthSync(data, data.loaded);

  // The in-app appearance choice overrides the phone setting; 'system' hands it back.
  const { appearance, loaded } = data;
  useEffect(() => {
    if (loaded) Appearance.setColorScheme(appearance === 'system' ? 'unspecified' : appearance);
  }, [appearance, loaded]);

  // First launch: nothing stored and never onboarded. Read synchronously so a
  // stale live query can't bounce the user back after onboarding finishes.
  if (isFirstLaunch()) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <NativeTabs
      backgroundColor={colors.surface}
      indicatorColor={colors.primarySoft}
      labelStyle={{ selected: { color: colors.ink } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t.today.tabToday}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="today" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="habits">
        <NativeTabs.Trigger.Label>{t.today.tabHabits}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.number" md="format_list_numbered" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t.today.tabSettings}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'gearshape', selected: 'gearshape.fill' }}
          md="settings"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
