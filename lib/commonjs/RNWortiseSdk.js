"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseSdk
} = _reactNative.NativeModules;
var _default = exports.default = {
  get isInitialized() {
    return RNWortiseSdk.isInitialized();
  },
  get isReady() {
    return RNWortiseSdk.isReady();
  },
  get version() {
    return RNWortiseSdk.getVersion();
  },
  initialize(assetKey) {
    return RNWortiseSdk.initialize(assetKey);
  },
  wait() {
    return RNWortiseSdk.wait();
  }
};
//# sourceMappingURL=RNWortiseSdk.js.map