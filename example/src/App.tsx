import React, { useEffect, useState } from 'react';
import {
  PermissionsAndroid,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  RNWortiseAdSettings,
  RNWortiseConsentManager,
  RNWortiseSdk,
} from '@wortise/react-native-sdk';
import SampleModule from './SampleModule';
import SettingsMenu from './components/SettingsMenu';
import TabBar from './components/TabBar';
import BannerScreen from './screens/BannerScreen';
import InterstitialScreen from './screens/InterstitialScreen';
import NativeScreen from './screens/NativeScreen';
import RewardedScreen from './screens/RewardedScreen';
import { useColors } from './theme';
import { useAppOpen } from './useAppOpen';

const ASSET_KEY = '41299e41-4c8f-47cb-83a7-4e718b437c16';

const TABS = [
  { icon: require('./assets/banner.png'), screen: BannerScreen, title: 'Banner' },
  { icon: require('./assets/interstitial.png'), screen: InterstitialScreen, title: 'Interstitial' },
  { icon: require('./assets/rewarded.png'), screen: RewardedScreen, title: 'Rewarded' },
  { icon: require('./assets/native.png'), screen: NativeScreen, title: 'Native' },
];

type Props = {
  testMode?: boolean;
};

export default function App({ testMode = false }: Props) {
  return (
    <SafeAreaProvider>
      <Home testMode={testMode} />
    </SafeAreaProvider>
  );
}

function Home({ testMode }: Required<Props>) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';

  const [index, setIndex] = useState(0);
  const [isInitialized, setInitialized] = useState(false);
  const [version, setVersion] = useState('');

  useEffect(() => {
    RNWortiseSdk.version.then(setVersion);

    initialize(testMode).then(() => setInitialized(true));
  }, [testMode]);

  useAppOpen('test-app-open', isInitialized && !testMode);

  const Screen = TABS[index].screen;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={[styles.toolbar, { paddingTop: insets.top }]}>
        <View style={styles.titles}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.onSurface }]}>
            Wortise SDK
          </Text>
          <Text style={[styles.version, { color: colors.onSurfaceVariant }]}>{version}</Text>
        </View>

        <SettingsMenu />
      </View>

      <View style={styles.screen}>
        <Screen />
      </View>

      <TabBar onSelect={setIndex} selectedIndex={index} tabs={TABS} />
    </View>
  );
}

async function initialize(testMode: boolean) {
  if (testMode) {
    RNWortiseAdSettings.setTestEnabled(true);

    await RNWortiseSdk.initialize(ASSET_KEY);
    return;
  }

  await requestPermissions();

  await RNWortiseSdk.initialize(ASSET_KEY);

  await RNWortiseConsentManager.requestIfRequired();
}

async function requestPermissions() {
  if (Platform.OS === 'ios') {
    await SampleModule.requestTracking();
    return;
  }

  await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
  ]);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  title: {
    fontSize: 22,
  },
  titles: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 64,
  },
  toolbar: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingLeft: 16,
    paddingRight: 4,
  },
  version: {
    fontSize: 14,
    fontWeight: '500',
  },
});
