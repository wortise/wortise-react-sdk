import { NativeEventEmitter, NativeModules } from 'react-native';
const {
  RNWortiseAppOpen
} = NativeModules;
const emitter = new NativeEventEmitter(RNWortiseAppOpen);
export default {
  get cooldownRemainingMs() {
    return RNWortiseAppOpen.cooldownRemainingMs();
  },
  get isAvailable() {
    return RNWortiseAppOpen.isAvailable();
  },
  get isInCooldown() {
    return RNWortiseAppOpen.isInCooldown();
  },
  get isShowing() {
    return RNWortiseAppOpen.isShowing();
  },
  addEventListener(eventType, handler) {
    return emitter.addListener(eventType, event => handler(event));
  },
  destroy() {
    RNWortiseAppOpen.destroy();
  },
  destroyAllPreloads() {
    RNWortiseAppOpen.destroyAllPreloads();
  },
  destroyPreload(adUnitId) {
    return RNWortiseAppOpen.destroyPreload(adUnitId);
  },
  getNumAdsAvailable(adUnitId) {
    return RNWortiseAppOpen.getNumAdsAvailable(adUnitId);
  },
  async isAdAvailable(adUnitId) {
    return (await RNWortiseAppOpen.getNumAdsAvailable(adUnitId)) > 0;
  },
  loadAd(requestParameters) {
    RNWortiseAppOpen.loadAd(requestParameters ?? {});
  },
  pollAd(adUnitId) {
    return RNWortiseAppOpen.pollAd(adUnitId);
  },
  reloadAd(requestParameters) {
    RNWortiseAppOpen.reloadAd(requestParameters ?? {});
  },
  removeAllListeners(eventType) {
    emitter.removeAllListeners(eventType);
  },
  setAdUnitId(adUnitId) {
    RNWortiseAppOpen.setAdUnitId(adUnitId);
  },
  setAutoRefresh(autoRefresh) {
    RNWortiseAppOpen.setAutoRefresh(autoRefresh);
  },
  setAutoReload(autoReload) {
    RNWortiseAppOpen.setAutoReload(autoReload);
  },
  showAd() {
    return RNWortiseAppOpen.showAd();
  },
  startPreload(adUnitId, options) {
    return RNWortiseAppOpen.startPreload(adUnitId, options ?? {});
  },
  tryToShowAd() {
    return RNWortiseAppOpen.tryToShowAd();
  }
};
//# sourceMappingURL=RNWortiseAppOpen.js.map