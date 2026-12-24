import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { RNWortiseAdSize, WortiseBanner } from '@wortise/react-native-sdk';
import AdScreen from '../components/AdScreen';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAdSession } from '../useAdSession';

const AD_UNITS = ['test-banner'];

type Banner = {
  adUnitId: string;
  collapsible: boolean;
  key: number;
};

export default function BannerScreen() {
  const session = useAdSession(AD_UNITS[0]);

  const { adUnitId, logEvent, logRevenue, setStatus, start } = session;

  const [banner, setBanner] = useState<Banner>();
  const [width, setWidth] = useState(0);

  const bannerRef = useRef<WortiseBanner>(null);

  useEffect(() => {
    if (banner) bannerRef.current?.loadAd();
  }, [banner]);

  const load = (value: string, collapsible = false) =>
    setBanner(current => ({ adUnitId: value, collapsible, key: (current?.key ?? 0) + 1 }));

  return (
    <AdScreen
      adUnits={AD_UNITS}
      loadTitle="Load banner"
      onLoad={value => load(value)}
      session={session}
    >
      <Button
        onPress={() => start(adUnitId, value => load(value, true))}
        testID="loadCollapsible"
        title="Load collapsible banner"
        variant="outlined"
      />

      <Card style={styles.card}>
        <View
          onLayout={event => setWidth(Math.floor(event.nativeEvent.layout.width))}
          style={styles.container}
          testID="banner"
        >
          {banner && (
            <WortiseBanner
              adSize={
                banner.collapsible
                  ? RNWortiseAdSize.getAnchoredAdaptiveBannerAdSize(width)
                  : RNWortiseAdSize.HEIGHT_50
              }
              adUnitId={banner.adUnitId}
              key={banner.key}
              onClicked={() => logEvent('Clicked')}
              onFailedToLoad={({ message }) => {
                setStatus('Failed to load');
                logEvent(`Failed to load: ${message}`);
              }}
              onImpression={() => logEvent('Impression')}
              onLoaded={() => {
                setStatus('Loaded');
                logEvent('Loaded');
              }}
              onRevenuePaid={logRevenue}
              ref={bannerRef}
              requestParameters={banner.collapsible ? { collapsible: 'bottom' } : undefined}
            />
          )}
        </View>
      </Card>
    </AdScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    padding: 8,
  },
  container: {
    alignItems: 'center',
  },
});
