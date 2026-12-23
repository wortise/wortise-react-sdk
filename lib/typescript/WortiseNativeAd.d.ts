import { EmitterSubscription } from 'react-native';
import { WortiseNativeAdImage, WortiseNativeMediaContent } from './WortiseNativeAdData';
import { WortiseRequestParameters } from './WortiseRequestParameters';
import { WortiseRevenueData } from './WortiseRevenueData';
type NativeAdEventMap = {
    onNativeClicked: null;
    onNativeImpression: null;
    onNativeRevenuePaid: WortiseRevenueData;
};
export type NativeAdEvent = keyof NativeAdEventMap;
export default class WortiseNativeAd {
    private _data;
    private _subscriptions;
    private constructor();
    static createForAdRequest(adUnitId: string, requestParameters?: WortiseRequestParameters): Promise<WortiseNativeAd>;
    get advertiser(): string | undefined;
    get body(): string | undefined;
    get callToAction(): string | undefined;
    get headline(): string | undefined;
    get icon(): WortiseNativeAdImage | undefined;
    get images(): WortiseNativeAdImage[] | undefined;
    get mediaContent(): WortiseNativeMediaContent | undefined;
    get price(): string | undefined;
    get store(): string | undefined;
    get rating(): number | undefined;
    get responseId(): string;
    addEventListener<K extends NativeAdEvent>(eventType: K, handler: (event: NativeAdEventMap[K]) => void): EmitterSubscription;
    destroy(): void;
    removeAllEventListeners(): void;
}
export {};
//# sourceMappingURL=WortiseNativeAd.d.ts.map