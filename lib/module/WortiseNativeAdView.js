function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { requireNativeComponent } from 'react-native';
const RNWortiseNativeAdView = requireNativeComponent('RNWortiseNativeAdView');
const WortiseNativeAdView = ({
  factoryId,
  nativeAd,
  ...rest
}) => {
  return /*#__PURE__*/React.createElement(RNWortiseNativeAdView, _extends({
    factoryId: factoryId,
    responseId: nativeAd.responseId
  }, rest));
};
export default WortiseNativeAdView;
//# sourceMappingURL=WortiseNativeAdView.js.map