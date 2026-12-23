import React from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Colors, useColors } from '../theme';
import type { AdSession, AdStatus } from '../useAdSession';
import Button from './Button';
import Card from './Card';

type Props = {
  adUnits: string[];
  children?: React.ReactNode;
  loadTitle: string;
  onLoad: (adUnitId: string) => void;
  session: AdSession;
};

export default function AdScreen({ adUnits, children, loadTitle, onLoad, session }: Props) {
  const colors = useColors();

  const { adUnitId, clearEvents, events, setAdUnitId, start, status } = session;

  const caption = [styles.caption, { color: colors.onSurfaceVariant }];

  const onChipPress = (value: string) => {
    setAdUnitId(value);
    start(value, onLoad);
  };

  const onLoadPress = () => start(adUnitId, onLoad);

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card style={styles.controls}>
        <View style={[styles.field, { borderColor: colors.outline }]}>
          <Text
            style={[
              styles.fieldLabel,
              { backgroundColor: colors.surface, color: colors.onSurfaceVariant },
            ]}
          >
            Ad unit ID
          </Text>
          <TextInput
            accessibilityLabel="Ad unit ID"
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setAdUnitId}
            onSubmitEditing={onLoadPress}
            returnKeyType="go"
            style={[styles.input, { color: colors.onSurface }]}
            testID="adUnitId"
            value={adUnitId}
          />
          <Pressable
            accessibilityLabel="Clear ad unit ID"
            accessibilityRole="button"
            onPress={() => setAdUnitId('')}
            style={styles.clear}
          >
            <Image
              source={require('../assets/clear.png')}
              style={{ tintColor: colors.onSurfaceVariant }}
            />
          </Pressable>
        </View>

        <Text style={[styles.chipsTitle, { color: colors.onSurfaceVariant }]}>Test ad units</Text>

        <ScrollView
          contentContainerStyle={styles.chips}
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
        >
          {adUnits.map(value => (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              key={value}
              onPress={() => onChipPress(value)}
              style={[styles.chip, { borderColor: colors.outlineVariant }]}
              testID={`chip-${value}`}
            >
              <Text style={[styles.chipLabel, { color: colors.onSurfaceVariant }]}>{value}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Button onPress={onLoadPress} testID="load" title={loadTitle} />

        <View style={styles.status}>
          {status === 'Loading…' && <ActivityIndicator color={colors.primary} size="small" />}
          <Text style={caption}>Status</Text>
          <Text
            style={[styles.statusValue, { color: statusColor(status, colors) }]}
            testID="status"
          >
            {status}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />

        <View style={styles.eventsHeader}>
          <Text style={caption}>Events</Text>
          <Button onPress={clearEvents} title="Clear" variant="text" />
        </View>

        <ScrollView nestedScrollEnabled style={styles.events}>
          <Text
            selectable
            style={[styles.eventsText, { color: colors.onSurfaceVariant }]}
            testID="events"
          >
            {events.length ? events.join('\n') : 'SDK callbacks will appear here…'}
          </Text>
        </ScrollView>
      </Card>

      {children}
    </ScrollView>
  );
}

function statusColor(status: AdStatus, colors: Colors): string {
  switch (status) {
    case 'Loaded':
      return colors.success;

    case 'Loading…':
      return colors.primary;

    case 'Failed to load':
    case 'Failed to show':
    case 'Invalid ad unit ID':
      return colors.error;

    default:
      return colors.onSurfaceVariant;
  }
}

const styles = StyleSheet.create({
  caption: {
    fontSize: 14,
    fontWeight: '500',
  },
  chip: {
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 32,
    paddingHorizontal: 16,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  chips: {
    gap: 8,
    marginBottom: 16,
    marginTop: 4,
  },
  chipsTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
  },
  clear: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  content: {
    gap: 16,
    padding: 16,
  },
  controls: {
    padding: 16,
  },
  divider: {
    height: 1,
    marginTop: 16,
  },
  events: {
    maxHeight: 140,
  },
  eventsHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  eventsText: {
    fontFamily: Platform.select({ default: 'monospace', ios: 'Menlo' }),
    fontSize: 12,
  },
  field: {
    alignItems: 'center',
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 8,
  },
  fieldLabel: {
    fontSize: 12,
    left: 12,
    paddingHorizontal: 4,
    position: 'absolute',
    top: -9,
  },
  input: {
    flex: 1,
    fontSize: 16,
    minHeight: 56,
    paddingLeft: 16,
  },
  status: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
    minHeight: 20,
  },
  statusValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
