"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const RNWortiseNativeAdView = (0, _reactNative.requireNativeComponent)('RNWortiseNativeAdView');
const WortiseNativeAdView = ({
  factoryId,
  nativeAd,
  ...rest
}) => {
  return /*#__PURE__*/_react.default.createElement(RNWortiseNativeAdView, _extends({
    factoryId: factoryId,
    responseId: nativeAd.responseId
  }, rest));
};
var _default = exports.default = WortiseNativeAdView;
//# sourceMappingURL=WortiseNativeAdView.js.map