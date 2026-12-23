import { EmitterSubscription } from 'react-native';
import { WortisePreloadOptions } from './WortisePreloadOptions';
import { WortiseRequestParameters } from './WortiseRequestParameters';
import { WortiseRevenueData } from './WortiseRevenueData';
type RewardedEventMap = {
    onRewardedAdPreloaded: {
        adUnitId: string;
    };
    onRewardedAdsExhausted: {
        adUnitId: string;
    };
    onRewardedClicked: null;
    onRewardedCompleted: {
        amount: number;
        label: string;
        success: boolean;
    };
    onRewardedDismissed: null;
    onRewardedFailedToLoad: {
        message: string;
        name: string;
    };
    onRewardedFailedToPreload: {
        adUnitId: string;
        message: string;
        name: string;
    };
    onRewardedFailedToShow: {
        message: string;
        name: string;
    };
    onRewardedImpression: null;
    onRewardedLoaded: null;
    onRewardedRefreshed: null;
    onRewardedRevenuePaid: WortiseRevenueData;
    onRewardedShown: null;
};
export type RewardedEvent = keyof RewardedEventMap;
declare const _default: {
    readonly cooldownRemainingMs: any;
    readonly isAvailable: any;
    readonly isInCooldown: any;
    readonly isShowing: any;
    addEventListener<K extends RewardedEvent>(eventType: K, handler: (event: RewardedEventMap[K]) => void): EmitterSubscription;
    destroy(): void;
    destroyAllPreloads(): void;
    destroyPreload(adUnitId: string): Promise<boolean>;
    getNumAdsAvailable(adUnitId: string): Promise<number>;
    isAdAvailable(adUnitId: string): Promise<boolean>;
    loadAd(requestParameters?: WortiseRequestParameters): void;
    pollAd(adUnitId: string): Promise<boolean>;
    reloadAd(requestParameters?: WortiseRequestParameters): void;
    removeAllListeners(eventType: RewardedEvent): void;
    setAdUnitId(adUnitId: string): void;
    setAutoRefresh(autoRefresh: boolean): void;
    showAd(): any;
    startPreload(adUnitId: string, options?: WortisePreloadOptions): Promise<boolean>;
};
export default _default;
//# sourceMappingURL=RNWortiseRewarded.d.ts.map