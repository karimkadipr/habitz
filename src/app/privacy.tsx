import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Card, Section, Text } from '@/components/ui';
import { useT } from '@/i18n';
import { space, useColors } from '@/theme';

/** Privacy policy. Also what Health Connect's "why does this app need access" points to. */
export default function PrivacyScreen() {
  const t = useT().privacy;
  const colors = useColors();
  return (
    <>
      <Stack.Screen options={{ title: t.title }} />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text variant="headline">{t.headline}</Text>
          <Text color="inkMuted">{t.intro}</Text>
        </View>

        <Section title={t.storesTitle}>
          <Card>
            <Text>{t.storesBody}</Text>
          </Card>
        </Section>

        <Section title={t.healthTitle}>
          <Card>
            <Text>{t.healthBody}</Text>
            <Text color="inkMuted">{t.healthNote}</Text>
          </Card>
        </Section>

        <Section title={t.notificationsTitle}>
          <Card>
            <Text>{t.notificationsBody}</Text>
          </Card>
        </Section>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.gutter,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    gap: space.section,
  },
  intro: { gap: space.sm },
});
