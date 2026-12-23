"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseInterstitial
} = _reactNative.NativeModules;
const emitter = new _reactNative.NativeEventEmitter(RNWortiseInterstitial);
var _default = exports.default = {
  get cooldownRemainingMs() {
    return RNWortiseInterstitial.cooldownRemainingMs();
  },
  get isAvailable() {
    return RNWortiseInterstitial.isAvailable();
  },
  get isInCooldown() {
    return RNWortiseInterstitial.isInCooldown();
  },
  get isShowing() {
    return RNWortiseInterstitial.isShowing();
  },
  addEventListener(eventType, handler) {
    return emitter.addListener(eventType, event => handler(event));
  },
  destroy() {
    RNWortiseInterstitial.destroy();
  },
  destroyAllPreloads() {
    RNWortiseInterstitial.destroyAllPreloads();
  },
  destroyPreload(adUnitId) {
    return RNWortiseInterstitial.destroyPreload(adUnitId);
  },
  getNumAdsAvailable(adUnitId) {
    return RNWortiseInterstitial.getNumAdsAvailable(adUnitId);
  },
  async isAdAvailable(adUnitId) {
    return (await RNWortiseInterstitial.getNumAdsAvailable(adUnitId)) > 0;
  },
  loadAd(requestParameters) {
    RNWortiseInterstitial.loadAd(requestParameters ?? {});
  },
  pollAd(adUnitId) {
    return RNWortiseInterstitial.pollAd(adUnitId);
  },
  reloadAd(requestParameters) {
    RNWortiseInterstitial.reloadAd(requestParameters ?? {});
  },
  removeAllListeners(eventType) {
    emitter.removeAllListeners(eventType);
  },
  setAdUnitId(adUnitId) {
    RNWortiseInterstitial.setAdUnitId(adUnitId);
  },
  setAutoRefresh(autoRefresh) {
    RNWortiseInterstitial.setAutoRefresh(autoRefresh);
  },
  showAd() {
    return RNWortiseInterstitial.showAd();
  },
  startPreload(adUnitId, options) {
    return RNWortiseInterstitial.startPreload(adUnitId, options ?? {});
  }
};
//# sourceMappingURL=RNWortiseInterstitial.js.map