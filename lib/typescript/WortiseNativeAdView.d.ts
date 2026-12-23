import React from 'react';
import { ViewProps } from 'react-native';
import WortiseNativeAd from './WortiseNativeAd';
export interface WortiseNativeAdViewProps extends ViewProps {
    factoryId: string;
    nativeAd: WortiseNativeAd;
}
declare const WortiseNativeAdView: React.FC<WortiseNativeAdViewProps>;
export default WortiseNativeAdView;
//# sourceMappingURL=WortiseNativeAdView.d.ts.map