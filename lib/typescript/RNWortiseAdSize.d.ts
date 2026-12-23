declare class AdSize {
    height: number;
    type: string;
    width: number;
    constructor(width?: number, height?: number, type?: string);
    static readonly HEIGHT_50: AdSize;
    static readonly HEIGHT_90: AdSize;
    static readonly HEIGHT_250: AdSize;
    static readonly HEIGHT_280: AdSize;
    static readonly MATCH_VIEW: AdSize;
    static getAnchoredAdaptiveBannerAdSize(width: number): AdSize;
    static getInlineAdaptiveBannerAdSize(width: number, maxHeight?: number): AdSize;
}
export default AdSize;
//# sourceMappingURL=RNWortiseAdSize.d.ts.map