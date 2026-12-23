import { useEffect } from 'react';
import { AppState } from 'react-native';
import {
  RNWortiseAppOpen,
  RNWortiseInterstitial,
  RNWortiseRewarded,
} from '@wortise/react-native-sdk';

const DISMISS_GRACE_MS = 1000;

export function useAppOpen(adUnitId: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let dismissedAt = 0;
    let isAdShowing = false;
    let wasInBackground = false;

    const onDismissed = () => {
      dismissedAt = Date.now();
      isAdShowing = false;
    };

    const onShown = () => {
      isAdShowing = true;
    };

    const subscriptions = [
      RNWortiseAppOpen.addEventListener('onAppOpenDismissed', onDismissed),
      RNWortiseAppOpen.addEventListener('onAppOpenShown', onShown),
      RNWortiseInterstitial.addEventListener('onInterstitialDismissed', onDismissed),
      RNWortiseInterstitial.addEventListener('onInterstitialShown', onShown),
      RNWortiseRewarded.addEventListener('onRewardedDismissed', onDismissed),
      RNWortiseRewarded.addEventListener('onRewardedShown', onShown),

      AppState.addEventListener('change', state => {
        if (state === 'background') wasInBackground = true;

        if (state !== 'active' || !wasInBackground) return;

        wasInBackground = false;

        if (isAdShowing || Date.now() - dismissedAt < DISMISS_GRACE_MS) return;

        RNWortiseAppOpen.tryToShowAd();
      }),
    ];

    RNWortiseAppOpen.setAdUnitId(adUnitId);
    RNWortiseAppOpen.setAutoReload(true);
    RNWortiseAppOpen.loadAd();

    return () => {
      subscriptions.forEach(subscription => subscription.remove());

      RNWortiseAppOpen.destroy();
    };
  }, [adUnitId, enabled]);
}
