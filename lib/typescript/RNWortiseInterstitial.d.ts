import { EmitterSubscription } from 'react-native';
import { WortisePreloadOptions } from './WortisePreloadOptions';
import { WortiseRequestParameters } from './WortiseRequestParameters';
import { WortiseRevenueData } from './WortiseRevenueData';
type InterstitialEventMap = {
    onInterstitialAdPreloaded: {
        adUnitId: string;
    };
    onInterstitialAdsExhausted: {
        adUnitId: string;
    };
    onInterstitialClicked: null;
    onInterstitialDismissed: null;
    onInterstitialFailedToLoad: {
        message: string;
        name: string;
    };
    onInterstitialFailedToPreload: {
        adUnitId: string;
        message: string;
        name: string;
    };
    onInterstitialFailedToShow: {
        message: string;
        name: string;
    };
    onInterstitialImpression: null;
    onInterstitialLoaded: null;
    onInterstitialRefreshed: null;
    onInterstitialRevenuePaid: WortiseRevenueData;
    onInterstitialShown: null;
};
export type InterstitialEvent = keyof InterstitialEventMap;
declare const _default: {
    readonly cooldownRemainingMs: any;
    readonly isAvailable: any;
    readonly isInCooldown: any;
    readonly isShowing: any;
    addEventListener<K extends InterstitialEvent>(eventType: K, handler: (event: InterstitialEventMap[K]) => void): EmitterSubscription;
    destroy(): void;
    destroyAllPreloads(): void;
    destroyPreload(adUnitId: string): Promise<boolean>;
    getNumAdsAvailable(adUnitId: string): Promise<number>;
    isAdAvailable(adUnitId: string): Promise<boolean>;
    loadAd(requestParameters?: WortiseRequestParameters): void;
    pollAd(adUnitId: string): Promise<boolean>;
    reloadAd(requestParameters?: WortiseRequestParameters): void;
    removeAllListeners(eventType: InterstitialEvent): void;
    setAdUnitId(adUnitId: string): void;
    setAutoRefresh(autoRefresh: boolean): void;
    showAd(): any;
    startPreload(adUnitId: string, options?: WortisePreloadOptions): Promise<boolean>;
};
export default _default;
//# sourceMappingURL=RNWortiseInterstitial.d.ts.map