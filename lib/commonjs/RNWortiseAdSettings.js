"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseAdSettings
} = _reactNative.NativeModules;
var _default = exports.default = {
  get assetKey() {
    return RNWortiseAdSettings.getAssetKey();
  },
  get isChildDirected() {
    return RNWortiseAdSettings.isChildDirected();
  },
  get isTestEnabled() {
    return RNWortiseAdSettings.isTestEnabled();
  },
  get maxAdContentRating() {
    return RNWortiseAdSettings.getMaxAdContentRating();
  },
  get userId() {
    return RNWortiseAdSettings.getUserId();
  },
  setChildDirected(enabled) {
    RNWortiseAdSettings.setChildDirected(enabled);
  },
  setMaxAdContentRating(rating) {
    RNWortiseAdSettings.setMaxAdContentRating(rating);
  },
  setTestEnabled(enabled) {
    RNWortiseAdSettings.setTestEnabled(enabled);
  },
  setUserId(userId) {
    RNWortiseAdSettings.setUserId(userId);
  }
};
//# sourceMappingURL=RNWortiseAdSettings.js.map