import React, { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RNWortiseAdSettings, RNWortiseConsentManager } from '@wortise/react-native-sdk';
import SampleModule from '../SampleModule';
import { useColors } from '../theme';
import { onFullscreenDismissed, onFullscreenShown } from '../useAppOpen';

const DISMISS_DELAY_MS = 400;

type Item = {
  checked?: boolean;
  onPress: () => void;
  title: string;
};

export default function SettingsMenu() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const [childDirected, setChildDirected] = useState(false);
  const [pending, setPending] = useState<Item['onPress']>();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    RNWortiseAdSettings.isChildDirected.then(setChildDirected);
  }, []);

  useEffect(() => {
    if (visible || !pending) return;

    const timer = setTimeout(() => {
      setPending(undefined);
      pending();
    }, DISMISS_DELAY_MS);

    return () => clearTimeout(timer);
  }, [pending, visible]);

  const items: Item[] = [
    {
      checked: childDirected,
      onPress: () => {
        RNWortiseAdSettings.setChildDirected(!childDirected);
        setChildDirected(!childDirected);
      },
      title: 'Child directed',
    },
    { onPress: () => RNWortiseConsentManager.request(), title: 'Change consent' },
    { onPress: showAdvertisingId, title: 'Advertising ID' },
    { onPress: openAdInspector, title: 'Google Ad Inspector' },
  ];

  const close = () => setVisible(false);

  return (
    <>
      <Pressable
        accessibilityLabel="Settings"
        accessibilityRole="button"
        onPress={() => setVisible(true)}
        style={styles.button}
        testID="menu"
      >
        <Image source={require('../assets/more.png')} style={{ tintColor: colors.onSurface }} />
      </Pressable>

      <Modal
        animationType="fade"
        navigationBarTranslucent
        onRequestClose={close}
        statusBarTranslucent
        transparent
        visible={visible}
      >
        <Pressable
          accessibilityLabel="Close menu"
          onPress={close}
          style={StyleSheet.absoluteFill}
        />

        <View
          style={[
            styles.menu,
            {
              backgroundColor: colors.surfaceContainer,
              right: insets.right + 8,
              top: insets.top + 8,
            },
          ]}
        >
          {items.map(({ checked, onPress, title }) => (
            <Pressable
              accessibilityRole={checked === undefined ? 'menuitem' : 'checkbox'}
              accessibilityState={{ checked }}
              android_ripple={{ color: colors.outlineVariant }}
              key={title}
              onPress={() => {
                setPending(() => onPress);
                close();
              }}
              style={styles.item}
            >
              <Text style={[styles.title, { color: colors.onSurface }]}>{title}</Text>
              {checked && (
                <Image
                  source={require('../assets/check.png')}
                  style={{ tintColor: colors.primary }}
                />
              )}
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

async function openAdInspector() {
  onFullscreenShown();

  try {
    await SampleModule.openAdInspector();
  } catch (error) {
    Alert.alert('Google Ad Inspector', (error as Error).message);
  } finally {
    onFullscreenDismissed();
  }
}

async function showAdvertisingId() {
  const { detail, id } = await SampleModule.getAdvertisingId();

  Alert.alert('Advertising ID', `${id ?? 'n/a'}\n\n${detail}`, [
    ...(id ? [{ onPress: () => SampleModule.copyToClipboard(id), text: 'Copy' }] : []),
    { text: 'OK' },
  ]);
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 24,
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  menu: {
    borderRadius: 4,
    elevation: 3,
    minWidth: 200,
    overflow: 'hidden',
    paddingVertical: 8,
    position: 'absolute',
    shadowColor: '#000000',
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  title: {
    fontSize: 16,
  },
});
