import { NativeEventEmitter, NativeModules } from 'react-native';
import { createFullscreenAd, WortiseAppOpenAdOptions } from './WortiseFullscreenAd';
import { WortisePreloadOptions } from './WortisePreloadOptions';
import { WortiseRevenueData } from './WortiseRevenueData';

const { RNWortiseAppOpen } = NativeModules;

const emitter = new NativeEventEmitter(RNWortiseAppOpen);

type AppOpenEventMap = {
  onAppOpenAdPreloaded: { adUnitId: string };
  onAppOpenAdsExhausted: { adUnitId: string };
  onAppOpenClicked: null;
  onAppOpenDismissed: null;
  onAppOpenFailedToLoad: { message: string; name: string };
  onAppOpenFailedToPreload: { adUnitId: string; message: string; name: string };
  onAppOpenFailedToShow: { message: string; name: string };
  onAppOpenImpression: null;
  onAppOpenLoaded: null;
  onAppOpenRefreshed: null;
  onAppOpenRevenuePaid: WortiseRevenueData;
  onAppOpenShown: null;
};

export type AppOpenEvent = keyof AppOpenEventMap;

const independentAdUnits = new Set<string>();

let appliedSelectionVersion = 0;
let selectedAdUnitId: string | null = null;
let selectionVersion = 0;

function createForAdUnit(adUnitId: string, options: WortiseAppOpenAdOptions = {}) {
  RNWortiseAppOpen.createAd(adUnitId);
  independentAdUnits.add(adUnitId);

  if (options.autoRefresh !== undefined) {
    RNWortiseAppOpen.setAutoRefresh(adUnitId, options.autoRefresh);
  }

  if (options.autoReload !== undefined) {
    RNWortiseAppOpen.setAutoReload(adUnitId, options.autoReload);
  }

  return Object.assign(
    createFullscreenAd<AppOpenEventMap>(
      RNWortiseAppOpen,
      emitter,
      () => adUnitId,
      false,
      () => independentAdUnits.delete(adUnitId),
    ),
    {
      adUnitId,

      pollAd(): Promise<boolean> {
        return RNWortiseAppOpen.pollAd(adUnitId);
      },

      setAutoReload(autoReload: boolean): void {
        RNWortiseAppOpen.setAutoReload(adUnitId, autoReload);
      },

      tryToShowAd(): Promise<boolean> {
        return RNWortiseAppOpen.tryToShowAd(adUnitId);
      },
    },
  );
}

export type WortiseAppOpenAd = ReturnType<typeof createForAdUnit>;

function selectAdUnit(adUnitId: string, polled = false): void {
  if (
    selectedAdUnitId !== null &&
    !independentAdUnits.has(selectedAdUnitId) &&
    (!polled || selectedAdUnitId !== adUnitId)
  ) {
    RNWortiseAppOpen.destroy(selectedAdUnitId);
  }

  selectedAdUnitId = adUnitId;
  RNWortiseAppOpen.setAdUnitId(adUnitId);
}

export default Object.assign(
  createFullscreenAd<AppOpenEventMap>(
    RNWortiseAppOpen,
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
      RNWortiseAppOpen.destroyAllPreloads();
    },

    destroyPreload(adUnitId: string): Promise<boolean> {
      return RNWortiseAppOpen.destroyPreload(adUnitId);
    },

    getNumAdsAvailable(adUnitId: string): Promise<number> {
      return RNWortiseAppOpen.getNumAdsAvailable(adUnitId);
    },

    async isAdAvailable(adUnitId: string): Promise<boolean> {
      return (await RNWortiseAppOpen.getNumAdsAvailable(adUnitId)) > 0;
    },

    async pollAd(adUnitId: string): Promise<boolean> {
      const version = ++selectionVersion;
      const polled: boolean = await RNWortiseAppOpen.pollAd(adUnitId);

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

    setAutoReload(autoReload: boolean): void {
      RNWortiseAppOpen.setAutoReload(selectedAdUnitId, autoReload);
    },

    tryToShowAd(): Promise<boolean> {
      return RNWortiseAppOpen.tryToShowAd(selectedAdUnitId);
    },

    startPreload(adUnitId: string, options?: WortisePreloadOptions): Promise<boolean> {
      return RNWortiseAppOpen.startPreload(adUnitId, options ?? {});
    },
  },
);
