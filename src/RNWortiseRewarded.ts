import { NativeEventEmitter, NativeModules } from 'react-native';
import { createFullscreenAd, WortiseReloadableAdOptions } from './WortiseFullscreenAd';
import { WortisePreloadOptions } from './WortisePreloadOptions';
import { WortiseRevenueData } from './WortiseRevenueData';

const { RNWortiseRewarded } = NativeModules;

const emitter = new NativeEventEmitter(RNWortiseRewarded);

type RewardedEventMap = {
  onRewardedAdPreloaded: { adUnitId: string };
  onRewardedAdsExhausted: { adUnitId: string };
  onRewardedClicked: null;
  onRewardedCompleted: { amount: number; label: string; success: boolean };
  onRewardedDismissed: null;
  onRewardedFailedToLoad: { message: string; name: string };
  onRewardedFailedToPreload: { adUnitId: string; message: string; name: string };
  onRewardedFailedToShow: { message: string; name: string };
  onRewardedImpression: null;
  onRewardedLoaded: null;
  onRewardedRefreshed: null;
  onRewardedRevenuePaid: WortiseRevenueData;
  onRewardedShown: null;
};

export type RewardedEvent = keyof RewardedEventMap;

let selectedAdUnitId: string | null = null;
let selectionVersion = 0;

function createForAdUnit(adUnitId: string, options: WortiseReloadableAdOptions = {}) {
  RNWortiseRewarded.createAd(adUnitId);

  if (options.autoRefresh !== undefined) {
    RNWortiseRewarded.setAutoRefresh(adUnitId, options.autoRefresh);
  }

  if (options.reloadOnDismissed !== undefined) {
    RNWortiseRewarded.setReloadOnDismissed(adUnitId, options.reloadOnDismissed);
  }

  return Object.assign(
    createFullscreenAd<RewardedEventMap>(RNWortiseRewarded, emitter, () => adUnitId),
    {
      adUnitId,

      pollAd(): Promise<boolean> {
        return RNWortiseRewarded.pollAd(adUnitId);
      },

      setReloadOnDismissed(enabled: boolean): void {
        RNWortiseRewarded.setReloadOnDismissed(adUnitId, enabled);
      },
    },
  );
}

export type WortiseRewardedAd = ReturnType<typeof createForAdUnit>;

export default Object.assign(
  createFullscreenAd<RewardedEventMap>(RNWortiseRewarded, emitter, () => selectedAdUnitId, true),
  {
    createForAdUnit,

    destroyAllPreloads(): void {
      RNWortiseRewarded.destroyAllPreloads();
    },

    destroyPreload(adUnitId: string): Promise<boolean> {
      return RNWortiseRewarded.destroyPreload(adUnitId);
    },

    getNumAdsAvailable(adUnitId: string): Promise<number> {
      return RNWortiseRewarded.getNumAdsAvailable(adUnitId);
    },

    async isAdAvailable(adUnitId: string): Promise<boolean> {
      return (await RNWortiseRewarded.getNumAdsAvailable(adUnitId)) > 0;
    },

    async pollAd(adUnitId: string): Promise<boolean> {
      const version = ++selectionVersion;
      const polled: boolean = await RNWortiseRewarded.pollAd(adUnitId);

      if (polled && version === selectionVersion) {
        selectedAdUnitId = adUnitId;
        RNWortiseRewarded.setAdUnitId(adUnitId);
      }

      return polled;
    },

    setAdUnitId(adUnitId: string): void {
      selectionVersion++;
      selectedAdUnitId = adUnitId;
      RNWortiseRewarded.setAdUnitId(adUnitId);
    },

    setReloadOnDismissed(enabled: boolean): void {
      RNWortiseRewarded.setReloadOnDismissed(selectedAdUnitId, enabled);
    },

    startPreload(adUnitId: string, options?: WortisePreloadOptions): Promise<boolean> {
      return RNWortiseRewarded.startPreload(adUnitId, options ?? {});
    },
  },
);
