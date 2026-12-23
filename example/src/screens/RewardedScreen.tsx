import React, { useEffect, useState } from 'react';
import { RNWortiseRewarded } from '@wortise/react-native-sdk';
import AdScreen from '../components/AdScreen';
import Button from '../components/Button';
import { useAdSession } from '../useAdSession';

const AD_UNITS = ['test-rewarded'];

export default function RewardedScreen() {
  const session = useAdSession(AD_UNITS[0]);

  const { logEvent, logRevenue, setStatus } = session;

  const [isAvailable, setAvailable] = useState(false);

  useEffect(() => {
    const subscriptions = [
      RNWortiseRewarded.addEventListener('onRewardedClicked', () => logEvent('Clicked')),

      RNWortiseRewarded.addEventListener('onRewardedCompleted', ({ amount, label, success }) =>
        logEvent(`Reward — label: ${label}, amount: ${amount}, success: ${success}`),
      ),

      RNWortiseRewarded.addEventListener('onRewardedDismissed', () => {
        setStatus('Dismissed');
        logEvent('Dismissed');
      }),

      RNWortiseRewarded.addEventListener('onRewardedFailedToLoad', ({ message }) => {
        setAvailable(false);
        setStatus('Failed to load');
        logEvent(`Failed to load: ${message}`);
      }),

      RNWortiseRewarded.addEventListener('onRewardedFailedToShow', ({ message }) => {
        setStatus('Failed to show');
        logEvent(`Failed to show: ${message}`);
      }),

      RNWortiseRewarded.addEventListener('onRewardedImpression', () => logEvent('Impression')),

      RNWortiseRewarded.addEventListener('onRewardedLoaded', () => {
        setAvailable(true);
        setStatus('Loaded');
        logEvent('Loaded');
      }),

      RNWortiseRewarded.addEventListener('onRewardedRefreshed', () => logEvent('Refreshed')),

      RNWortiseRewarded.addEventListener('onRewardedRevenuePaid', logRevenue),

      RNWortiseRewarded.addEventListener('onRewardedShown', () => {
        setAvailable(false);
        logEvent('Shown');
      }),
    ];

    return () => {
      subscriptions.forEach(subscription => subscription.remove());

      RNWortiseRewarded.destroy();
    };
  }, [logEvent, logRevenue, setStatus]);

  const load = (adUnitId: string) => {
    setAvailable(false);

    RNWortiseRewarded.destroy();
    RNWortiseRewarded.setAdUnitId(adUnitId);
    RNWortiseRewarded.loadAd();
  };

  const show = async () => {
    if (!(await RNWortiseRewarded.showAd())) setStatus('Failed to show');
  };

  return (
    <AdScreen adUnits={AD_UNITS} loadTitle="Load rewarded" onLoad={load} session={session}>
      <Button
        disabled={!isAvailable}
        onPress={show}
        testID="show"
        title="Show rewarded"
        variant="tonal"
      />
    </AdScreen>
  );
}
