"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseNativeAdLoader
} = _reactNative.NativeModules;
const emitter = new _reactNative.NativeEventEmitter(RNWortiseNativeAdLoader);
class WortiseNativeAd {
  _subscriptions = [];
  constructor(data) {
    this._data = data;
  }
  static createForAdRequest(adUnitId, requestParameters) {
    return RNWortiseNativeAdLoader.loadAd(adUnitId, requestParameters).then(data => new WortiseNativeAd(data));
  }
  get advertiser() {
    return this._data.advertiser;
  }
  get body() {
    return this._data.body;
  }
  get callToAction() {
    return this._data.callToAction;
  }
  get headline() {
    return this._data.headline;
  }
  get icon() {
    return this._data.icon;
  }
  get images() {
    return this._data.images;
  }
  get mediaContent() {
    return this._data.mediaContent;
  }
  get price() {
    return this._data.price;
  }
  get store() {
    return this._data.store;
  }
  get rating() {
    return this._data.rating;
  }
  get responseId() {
    return this._data.responseId;
  }
  addEventListener(eventType, handler) {
    const responseId = this._data.responseId;
    const subscription = emitter.addListener(eventType, event => {
      const {
        data,
        responseId: eventResponseId
      } = event;
      if (eventResponseId === responseId) {
        handler(data ?? null);
      }
    });
    this._subscriptions.push(subscription);
    return subscription;
  }
  destroy() {
    this.removeAllEventListeners();
    RNWortiseNativeAdLoader.destroyAd(this._data.responseId);
  }
  removeAllEventListeners() {
    this._subscriptions.forEach(sub => sub.remove());
    this._subscriptions = [];
  }
}
exports.default = WortiseNativeAd;
//# sourceMappingURL=WortiseNativeAd.js.map