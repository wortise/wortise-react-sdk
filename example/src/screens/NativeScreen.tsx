import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, useColorScheme } from 'react-native';
import { WortiseNativeAd, WortiseNativeAdView } from '@wortise/react-native-sdk';
import AdScreen from '../components/AdScreen';
import Card from '../components/Card';
import { useAdSession } from '../useAdSession';

const AD_UNITS = ['test-native'];

const FACTORY_ID = 'sample-native';

export default function NativeScreen() {
  const colorScheme = useColorScheme();
  const session = useAdSession(AD_UNITS[0]);

  const { logEvent, logRevenue, setStatus } = session;

  const [nativeAd, setNativeAd] = useState<WortiseNativeAd>();

  const requestId = useRef(0);

  useEffect(
    () => () => {
      requestId.current++;
    },
    [],
  );

  useEffect(() => () => nativeAd?.destroy(), [nativeAd]);

  const load = async (adUnitId: string) => {
    const id = ++requestId.current;

    setNativeAd(undefined);

    try {
      const ad = await WortiseNativeAd.createForAdRequest(adUnitId);

      if (id !== requestId.current) {
        ad.destroy();
        return;
      }

      ad.addEventListener('onNativeClicked', () => logEvent('Clicked'));
      ad.addEventListener('onNativeImpression', () => logEvent('Impression'));
      ad.addEventListener('onNativeRevenuePaid', logRevenue);

      setNativeAd(ad);
      setStatus('Loaded');
      logEvent('Loaded');
    } catch (error) {
      if (id !== requestId.current) return;

      setStatus('Failed to load');
      logEvent(`Failed to load: ${(error as Error).message}`);
    }
  };

  return (
    <AdScreen adUnits={AD_UNITS} loadTitle="Load native" onLoad={load} session={session}>
      <Card style={styles.card} testID="native">
        {nativeAd && (
          <WortiseNativeAdView
            factoryId={FACTORY_ID}
            key={
              Platform.OS === 'android'
                ? `${nativeAd.responseId}-${colorScheme}`
                : nativeAd.responseId
            }
            nativeAd={nativeAd}
            style={styles.nativeAd}
          />
        )}
      </Card>
    </AdScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    padding: 8,
  },
  nativeAd: {
    height: 390,
    width: '100%',
  },
});
