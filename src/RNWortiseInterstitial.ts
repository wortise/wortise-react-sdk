import { NativeEventEmitter, NativeModules } from 'react-native';
import { createFullscreenAd, WortiseReloadableAdOptions } from './WortiseFullscreenAd';
import { WortisePreloadOptions } from './WortisePreloadOptions';
import { WortiseRevenueData } from './WortiseRevenueData';

const { RNWortiseInterstitial } = NativeModules;

const emitter = new NativeEventEmitter(RNWortiseInterstitial);

type InterstitialEventMap = {
  onInterstitialAdPreloaded: { adUnitId: string };
  onInterstitialAdsExhausted: { adUnitId: string };
  onInterstitialClicked: null;
  onInterstitialDismissed: null;
  onInterstitialFailedToLoad: { message: string; name: string };
  onInterstitialFailedToPreload: { adUnitId: string; message: string; name: string };
  onInterstitialFailedToShow: { message: string; name: string };
  onInterstitialImpression: null;
  onInterstitialLoaded: null;
  onInterstitialRefreshed: null;
  onInterstitialRevenuePaid: WortiseRevenueData;
  onInterstitialShown: null;
};

export type InterstitialEvent = keyof InterstitialEventMap;

const independentAdUnits = new Set<string>();

let appliedSelectionVersion = 0;
let selectedAdUnitId: string | null = null;
let selectionVersion = 0;

function createForAdUnit(adUnitId: string, options: WortiseReloadableAdOptions = {}) {
  RNWortiseInterstitial.createAd(adUnitId);
  independentAdUnits.add(adUnitId);

  if (options.autoRefresh !== undefined) {
    RNWortiseInterstitial.setAutoRefresh(adUnitId, options.autoRefresh);
  }

  if (options.reloadOnDismissed !== undefined) {
    RNWortiseInterstitial.setReloadOnDismissed(adUnitId, options.reloadOnDismissed);
  }

  return Object.assign(
    createFullscreenAd<InterstitialEventMap>(
      RNWortiseInterstitial,
      emitter,
      () => adUnitId,
      false,
      () => independentAdUnits.delete(adUnitId),
    ),
    {
      adUnitId,

      pollAd(): Promise<boolean> {
        return RNWortiseInterstitial.pollAd(adUnitId);
      },

      setReloadOnDismissed(enabled: boolean): void {
        RNWortiseInterstitial.setReloadOnDismissed(adUnitId, enabled);
      },
    },
  );
}

export type WortiseInterstitialAd = ReturnType<typeof createForAdUnit>;

function selectAdUnit(adUnitId: string, polled = false): void {
  if (
    selectedAdUnitId !== null &&
    !independentAdUnits.has(selectedAdUnitId) &&
    (!polled || selectedAdUnitId !== adUnitId)
  ) {
    RNWortiseInterstitial.destroy(selectedAdUnitId);
  }

  selectedAdUnitId = adUnitId;
  RNWortiseInterstitial.setAdUnitId(adUnitId);
}

export default Object.assign(
  createFullscreenAd<InterstitialEventMap>(
    RNWortiseInterstitial,
    emitter,
    () => selectedAdUnitId,
    true,
    id => {
      appliedSelectionVersion = ++selectionVersion;

      if (id !== null) independentAdUnits.delete(id);
    },
  ),
  {
    createForAdUnit,

    destroyAllPreloads(): void {
      RNWortiseInterstitial.destroyAllPreloads();
    },

    destroyPreload(adUnitId: string): Promise<boolean> {
      return RNWortiseInterstitial.destroyPreload(adUnitId);
    },

    getNumAdsAvailable(adUnitId: string): Promise<number> {
      return RNWortiseInterstitial.getNumAdsAvailable(adUnitId);
    },

    async isAdAvailable(adUnitId: string): Promise<boolean> {
      return (await RNWortiseInterstitial.getNumAdsAvailable(adUnitId)) > 0;
    },

    async pollAd(adUnitId: string): Promise<boolean> {
      const version = ++selectionVersion;
      const polled: boolean = await RNWortiseInterstitial.pollAd(adUnitId);

      if (polled && version > appliedSelectionVersion) {
        appliedSelectionVersion = version;
        selectAdUnit(adUnitId, true);
      }

      return polled;
    },

    setAdUnitId(adUnitId: string): void {
      appliedSelectionVersion = ++selectionVersion;
      selectAdUnit(adUnitId);
    },

    setReloadOnDismissed(enabled: boolean): void {
      RNWortiseInterstitial.setReloadOnDismissed(selectedAdUnitId, enabled);
    },

    startPreload(adUnitId: string, options?: WortisePreloadOptions): Promise<boolean> {
      return RNWortiseInterstitial.startPreload(adUnitId, options ?? {});
    },
  },
);
