import React, { useEffect, useState } from 'react';
import { RNWortiseInterstitial } from '@wortise/react-native-sdk';
import AdScreen from '../components/AdScreen';
import Button from '../components/Button';
import { useAdSession } from '../useAdSession';

const AD_UNITS = ['test-interstitial'];

export default function InterstitialScreen() {
  const session = useAdSession(AD_UNITS[0]);

  const { logEvent, logRevenue, setStatus } = session;

  const [isAvailable, setAvailable] = useState(false);

  useEffect(() => {
    const subscriptions = [
      RNWortiseInterstitial.addEventListener('onInterstitialClicked', () => logEvent('Clicked')),

      RNWortiseInterstitial.addEventListener('onInterstitialDismissed', () => {
        setStatus('Dismissed');
        logEvent('Dismissed');
      }),

      RNWortiseInterstitial.addEventListener('onInterstitialFailedToLoad', ({ message }) => {
        setAvailable(false);
        setStatus('Failed to load');
        logEvent(`Failed to load: ${message}`);
      }),

      RNWortiseInterstitial.addEventListener('onInterstitialFailedToShow', ({ message }) => {
        setStatus('Failed to show');
        logEvent(`Failed to show: ${message}`);
      }),

      RNWortiseInterstitial.addEventListener('onInterstitialImpression', () =>
        logEvent('Impression'),
      ),

      RNWortiseInterstitial.addEventListener('onInterstitialLoaded', () => {
        setAvailable(true);
        setStatus('Loaded');
        logEvent('Loaded');
      }),

      RNWortiseInterstitial.addEventListener('onInterstitialRefreshed', () =>
        logEvent('Refreshed'),
      ),

      RNWortiseInterstitial.addEventListener('onInterstitialRevenuePaid', logRevenue),

      RNWortiseInterstitial.addEventListener('onInterstitialShown', () => {
        setAvailable(false);
        logEvent('Shown');
      }),
    ];

    return () => {
      subscriptions.forEach(subscription => subscription.remove());

      RNWortiseInterstitial.destroy();
    };
  }, [logEvent, logRevenue, setStatus]);

  const load = (adUnitId: string) => {
    setAvailable(false);

    RNWortiseInterstitial.destroy();
    RNWortiseInterstitial.setAdUnitId(adUnitId);
    RNWortiseInterstitial.loadAd();
  };

  const show = async () => {
    if (!(await RNWortiseInterstitial.showAd())) setStatus('Failed to show');
  };

  return (
    <AdScreen adUnits={AD_UNITS} loadTitle="Load interstitial" onLoad={load} session={session}>
      <Button
        disabled={!isAvailable}
        onPress={show}
        testID="show"
        title="Show interstitial"
        variant="tonal"
      />
    </AdScreen>
  );
}
