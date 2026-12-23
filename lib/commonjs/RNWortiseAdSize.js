"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
class AdSize {
  constructor(width, height, type) {
    this.height = height ?? -1;
    this.width = width ?? -1;
    this.type = type ?? 'normal';
  }
  static HEIGHT_50 = new AdSize(-1, 50);
  static HEIGHT_90 = new AdSize(-1, 90);
  static HEIGHT_250 = new AdSize(-1, 250);
  static HEIGHT_280 = new AdSize(-1, 280);
  static MATCH_VIEW = new AdSize(-1, -1);
  static getAnchoredAdaptiveBannerAdSize(width) {
    return new AdSize(width, -1, 'anchored');
  }
  static getInlineAdaptiveBannerAdSize(width, maxHeight) {
    return new AdSize(width, maxHeight, 'inline');
  }
}
var _default = exports.default = AdSize;
//# sourceMappingURL=RNWortiseAdSize.js.map