import { Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Card, Section, Text } from '@/components/ui';
import { space, useColors } from '@/theme';

/** Privacy policy. Also what Health Connect's "why does this app need access" points to. */
export default function PrivacyScreen() {
  const colors = useColors();
  return (
    <>
      <Stack.Screen options={{ title: 'Privacy' }} />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text variant="headline">Your data stays on this phone</Text>
          <Text color="inkMuted">
            Keystone has no account, no server and no analytics. It makes no network requests.
          </Text>
        </View>

        <Section title="What Keystone stores">
          <Card>
            <Text>
              Your habits, the days you log, and your settings, in a database inside the app. You
              can export it as a file, import it again, or delete it all from Settings.
            </Text>
          </Card>
        </Section>

        <Section title="Health data">
          <Card>
            <Text>
              Only if you link a habit to it, Keystone reads today’s steps, mindful minutes,
              exercise minutes or last night’s sleep from Apple Health or Health Connect. It reads
              only the kinds you link, only while the app is open, and only to mark that habit done.
            </Text>
            <Text color="inkMuted">
              Health data is never written, stored, exported or sent anywhere: only the “done” mark
              on the habit is saved. You can turn access off at any time in the Health app or in
              Health Connect.
            </Text>
          </Card>
        </Section>

        <Section title="Notifications and widget">
          <Card>
            <Text>
              Reminders are scheduled on the phone itself. The home-screen widget shows your habit
              names for today, and on iPhone it keeps the ticks you make until the app saves them.
            </Text>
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
