"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseRewarded
} = _reactNative.NativeModules;
const emitter = new _reactNative.NativeEventEmitter(RNWortiseRewarded);
var _default = exports.default = {
  get cooldownRemainingMs() {
    return RNWortiseRewarded.cooldownRemainingMs();
  },
  get isAvailable() {
    return RNWortiseRewarded.isAvailable();
  },
  get isInCooldown() {
    return RNWortiseRewarded.isInCooldown();
  },
  get isShowing() {
    return RNWortiseRewarded.isShowing();
  },
  addEventListener(eventType, handler) {
    return emitter.addListener(eventType, event => handler(event));
  },
  destroy() {
    RNWortiseRewarded.destroy();
  },
  destroyAllPreloads() {
    RNWortiseRewarded.destroyAllPreloads();
  },
  destroyPreload(adUnitId) {
    return RNWortiseRewarded.destroyPreload(adUnitId);
  },
  getNumAdsAvailable(adUnitId) {
    return RNWortiseRewarded.getNumAdsAvailable(adUnitId);
  },
  async isAdAvailable(adUnitId) {
    return (await RNWortiseRewarded.getNumAdsAvailable(adUnitId)) > 0;
  },
  loadAd(requestParameters) {
    RNWortiseRewarded.loadAd(requestParameters ?? {});
  },
  pollAd(adUnitId) {
    return RNWortiseRewarded.pollAd(adUnitId);
  },
  reloadAd(requestParameters) {
    RNWortiseRewarded.reloadAd(requestParameters ?? {});
  },
  removeAllListeners(eventType) {
    emitter.removeAllListeners(eventType);
  },
  setAdUnitId(adUnitId) {
    RNWortiseRewarded.setAdUnitId(adUnitId);
  },
  setAutoRefresh(autoRefresh) {
    RNWortiseRewarded.setAutoRefresh(autoRefresh);
  },
  showAd() {
    return RNWortiseRewarded.showAd();
  },
  startPreload(adUnitId, options) {
    return RNWortiseRewarded.startPreload(adUnitId, options ?? {});
  }
};
//# sourceMappingURL=RNWortiseRewarded.js.map