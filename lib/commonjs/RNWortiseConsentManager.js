"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseConsentManager
} = _reactNative.NativeModules;
var _default = exports.default = {
  get canCollectData() {
    return RNWortiseConsentManager.canCollectData();
  },
  get canRequestPersonalizedAds() {
    return RNWortiseConsentManager.canRequestPersonalizedAds();
  },
  get exists() {
    return RNWortiseConsentManager.exists();
  },
  request() {
    return RNWortiseConsentManager.request();
  },
  requestIfRequired() {
    return RNWortiseConsentManager.requestIfRequired();
  }
};
//# sourceMappingURL=RNWortiseConsentManager.js.map