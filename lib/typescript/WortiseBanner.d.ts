import React from 'react';
import { SizeChangeEvent, WortiseBannerProps } from './WortiseBannerProps';
import { WortiseRevenueData } from './WortiseRevenueData';
type WortiseBannerStyle = {
    height?: number | string;
    width?: number | string;
};
type WortiseBannerState = {
    style: WortiseBannerStyle;
};
type WortiseBannerView = React.ComponentRef<typeof RNWortiseBanner>;
type WortiseBannerError = {
    message: string;
    name: string;
};
declare class WortiseBanner extends React.Component<WortiseBannerProps, WortiseBannerState> {
    static get AUTO_REFRESH_DEFAULT_TIME(): number;
    static get AUTO_REFRESH_DISABLED(): number;
    static get AUTO_REFRESH_MAX_TIME(): number;
    static get AUTO_REFRESH_MIN_TIME(): number;
    static get AUTO_REFRESH_UNSPECIFIED(): number;
    ref: React.RefObject<WortiseBannerView | null>;
    constructor(props: WortiseBannerProps);
    componentDidUpdate(prevProps: WortiseBannerProps): void;
    handleFailedToLoad(event: {
        nativeEvent: WortiseBannerError;
    }): void;
    handleRevenuePaid(event: {
        nativeEvent: WortiseRevenueData;
    }): void;
    handleSizeChange(event: {
        nativeEvent: SizeChangeEvent;
    }): void;
    loadAd(): void;
    render(): React.JSX.Element;
    private static computeStyle;
}
type RNWortiseBannerProps = Omit<WortiseBannerProps, 'onFailedToLoad' | 'onRevenuePaid'> & {
    onFailedToLoad?: (event: {
        nativeEvent: WortiseBannerError;
    }) => void;
    onRevenuePaid?: (event: {
        nativeEvent: WortiseRevenueData;
    }) => void;
};
declare const RNWortiseBanner: import("react-native").HostComponent<RNWortiseBannerProps>;
export default WortiseBanner;
//# sourceMappingURL=WortiseBanner.d.ts.map