import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Chip,
  DayPicker,
  DotStrip,
  EmptyState,
  RankBadge,
  Screen,
  SectionHeader,
  Text,
  TextField,
} from '@/components/ui';
import type { DayMark } from '@/engine/types';
import { space } from '@/theme';

const week: DayMark[] = ['done', 'done', 'mini', 'missed', 'rest', 'done', 'future'];
const twoWeeks: DayMark[] = [
  'done',
  'done',
  'done',
  'rest',
  'mini',
  'done',
  'missed',
  'done',
  'done',
  'rest',
  'done',
  'mini',
  'done',
  'future',
];

/** Dev-only component gallery. Reachable from Settings in development builds. */
export default function ComponentGallery() {
  const [days, setDays] = useState([1, 2, 3, 4, 5]);
  const [name, setName] = useState('');
  const [chip, setChip] = useState(false);

  return (
    <Screen title="Components">
      <SectionHeader title="Type" />
      <Text variant="display">Display</Text>
      <Text variant="statement">Reading slipped. Let&apos;s bring it back today.</Text>
      <Text variant="title">Read 10 pages</Text>
      <Text>Body text: the two-minute version counts.</Text>
      <Text variant="label" color="inkMuted">
        Label · Lv 2/4
      </Text>
      <Text variant="numeric">87%</Text>

      <SectionHeader title="Buttons" />
      <Button label="Bring it back" />
      <Button label="Not now" variant="secondary" />
      <Button label="Skip today" variant="ghost" />
      <Button label="Delete all data" variant="danger" />
      <Button label="Large block" size="lg" block />
      <Button label="Disabled" disabled />
      <Button label="Loading" loading />

      <SectionHeader title="Chips" />
      <View style={styles.row}>
        <Chip label="Lv 2/4" />
        <Chip label="Starts Mon" tone="primary" />
        <Chip label="Focus" tone="focus" />
        <Chip label={chip ? 'Selected' : 'Tap me'} selected={chip} onPress={() => setChip(!chip)} />
      </View>

      <SectionHeader title="Rank badges" />
      <View style={styles.row}>
        <RankBadge rank={1} focus />
        <RankBadge rank={2} />
        <RankBadge rank={3} />
        <RankBadge rank={12} size={36} />
      </View>

      <SectionHeader title="Dot strips" />
      <DotStrip days={week} />
      <DotStrip days={twoWeeks} size={10} />

      <SectionHeader
        title="Section header"
        count="3/4"
        right={<Button label="Add" variant="ghost" />}
      />

      <SectionHeader title="Cards" />
      <Card>
        <Text variant="title">Surface card</Text>
        <Text color="inkMuted">Rows and content.</Text>
      </Card>
      <Card tone="focus">
        <Text variant="statement">Reading slipped. Let&apos;s bring it back today.</Text>
        <Text color="inkMuted">The 2-minute version counts.</Text>
      </Card>
      <Card tone="inset">
        <Text color="inkMuted">Inset card</Text>
      </Card>

      <SectionHeader title="Text field" />
      <TextField label="Name" placeholder="Read" value={name} onChangeText={setName} />
      <TextField
        label="Why"
        placeholder="I want to be someone who reads."
        serif
        multiline
        hint="Optional"
      />

      <SectionHeader title="Day picker" />
      <DayPicker value={days} onChange={setDays} />

      <SectionHeader title="Empty state" />
      <Card>
        <EmptyState
          title="Nothing here yet"
          message="Add the habit that matters most. You can add more later."
          actionLabel="Add a habit"
          onAction={() => {}}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
});
