import { useEffect } from 'react';
import { AppState } from 'react-native';
import {
  RNWortiseAppOpen,
  RNWortiseInterstitial,
  RNWortiseRewarded,
} from '@wortise/react-native-sdk';

const DISMISS_GRACE_MS = 1000;

let dismissedAt = 0;
let isFullscreenVisible = false;

export function onFullscreenDismissed() {
  dismissedAt = Date.now();
  isFullscreenVisible = false;
}

export function onFullscreenShown() {
  isFullscreenVisible = true;
}

export function useAppOpen(adUnitId: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let wasInBackground = false;

    const subscriptions = [
      RNWortiseAppOpen.addEventListener('onAppOpenDismissed', onFullscreenDismissed),
      RNWortiseAppOpen.addEventListener('onAppOpenShown', onFullscreenShown),
      RNWortiseInterstitial.addEventListener('onInterstitialDismissed', onFullscreenDismissed),
      RNWortiseInterstitial.addEventListener('onInterstitialShown', onFullscreenShown),
      RNWortiseRewarded.addEventListener('onRewardedDismissed', onFullscreenDismissed),
      RNWortiseRewarded.addEventListener('onRewardedShown', onFullscreenShown),

      AppState.addEventListener('change', state => {
        if (state === 'background') wasInBackground = true;

        if (state !== 'active' || !wasInBackground) return;

        wasInBackground = false;

        if (isFullscreenVisible || Date.now() - dismissedAt < DISMISS_GRACE_MS) return;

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
