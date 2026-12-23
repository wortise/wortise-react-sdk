import { EmitterSubscription } from 'react-native';
import { WortisePreloadOptions } from './WortisePreloadOptions';
import { WortiseRequestParameters } from './WortiseRequestParameters';
import { WortiseRevenueData } from './WortiseRevenueData';
type AppOpenEventMap = {
    onAppOpenAdPreloaded: {
        adUnitId: string;
    };
    onAppOpenAdsExhausted: {
        adUnitId: string;
    };
    onAppOpenClicked: null;
    onAppOpenDismissed: null;
    onAppOpenFailedToLoad: {
        message: string;
        name: string;
    };
    onAppOpenFailedToPreload: {
        adUnitId: string;
        message: string;
        name: string;
    };
    onAppOpenFailedToShow: {
        message: string;
        name: string;
    };
    onAppOpenImpression: null;
    onAppOpenLoaded: null;
    onAppOpenRefreshed: null;
    onAppOpenRevenuePaid: WortiseRevenueData;
    onAppOpenShown: null;
};
export type AppOpenEvent = keyof AppOpenEventMap;
declare const _default: {
    readonly cooldownRemainingMs: any;
    readonly isAvailable: any;
    readonly isInCooldown: any;
    readonly isShowing: any;
    addEventListener<K extends AppOpenEvent>(eventType: K, handler: (event: AppOpenEventMap[K]) => void): EmitterSubscription;
    destroy(): void;
    destroyAllPreloads(): void;
    destroyPreload(adUnitId: string): Promise<boolean>;
    getNumAdsAvailable(adUnitId: string): Promise<number>;
    isAdAvailable(adUnitId: string): Promise<boolean>;
    loadAd(requestParameters?: WortiseRequestParameters): void;
    pollAd(adUnitId: string): Promise<boolean>;
    reloadAd(requestParameters?: WortiseRequestParameters): void;
    removeAllListeners(eventType: AppOpenEvent): void;
    setAdUnitId(adUnitId: string): void;
    setAutoRefresh(autoRefresh: boolean): void;
    setAutoReload(autoReload: boolean): void;
    showAd(): any;
    startPreload(adUnitId: string, options?: WortisePreloadOptions): Promise<boolean>;
    tryToShowAd(): any;
};
export default _default;
//# sourceMappingURL=RNWortiseAppOpen.d.ts.map