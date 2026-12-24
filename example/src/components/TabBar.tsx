import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../theme';

export type Tab = {
  icon: ImageSourcePropType;
  title: string;
};

type Props = {
  onSelect: (index: number) => void;
  selectedIndex: number;
  tabs: Tab[];
};

export default function TabBar({ onSelect, selectedIndex, tabs }: Props) {
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { backgroundColor: colors.surfaceContainer, paddingBottom: bottom }]}
    >
      {tabs.map(({ icon, title }, index) => {
        const selected = index === selectedIndex;

        return (
          <Pressable
            accessibilityLabel={title}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            key={title}
            onPress={() => onSelect(index)}
            style={styles.tab}
            testID={`tab-${title}`}
          >
            <View
              style={[
                styles.indicator,
                { backgroundColor: selected ? colors.secondaryContainer : 'transparent' },
              ]}
            >
              <Image
                source={icon}
                style={{
                  tintColor: selected ? colors.onSecondaryContainer : colors.onSurfaceVariant,
                }}
              />
            </View>
            <Text
              style={[
                styles.title,
                { color: selected ? colors.onSurface : colors.onSurfaceVariant },
                selected && styles.selectedTitle,
              ]}
            >
              {title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
  },
  indicator: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 64,
  },
  selectedTitle: {
    fontWeight: '700',
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
    paddingBottom: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 12,
    fontWeight: '500',
  },
});
