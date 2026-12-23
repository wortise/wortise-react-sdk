"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _react = _interopRequireWildcard(require("react"));
var _reactNative = require("react-native");
var _RNWortiseAdSize = _interopRequireDefault(require("./RNWortiseAdSize"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
var cache;
function _interopRequireWildcard(e, t) { if (!t && e && e.__esModule) return e; var r, c, a = Object.defineProperty, n = { __proto__: null, default: e }; if (Object(e) !== e) return n; if (cache || "function" != typeof WeakMap || (cache = new WeakMap()), cache) { if (cache.has(e)) return cache.get(e); cache.set(e, n); } for (c in e) "default" !== c && {}.hasOwnProperty.call(e, c) && ((r = a && Object.getOwnPropertyDescriptor(e, c)) && (r.get || r.set) ? a(n, c, r) : n[c] = e[c]); return n; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const bannerUIManager = _reactNative.UIManager;
function unwrap(event) {
  return {
    ...event.nativeEvent,
    nativeEvent: event.nativeEvent
  };
}
class WortiseBanner extends _react.default.Component {
  static get AUTO_REFRESH_DEFAULT_TIME() {
    return 60 * 1000;
  }
  static get AUTO_REFRESH_DISABLED() {
    return -1;
  }
  static get AUTO_REFRESH_MAX_TIME() {
    return 120 * 1000;
  }
  static get AUTO_REFRESH_MIN_TIME() {
    return 30 * 1000;
  }
  static get AUTO_REFRESH_UNSPECIFIED() {
    return 0;
  }
  ref = /*#__PURE__*/(0, _react.createRef)();
  constructor(props) {
    super(props);
    this.handleFailedToLoad = this.handleFailedToLoad.bind(this);
    this.handleRevenuePaid = this.handleRevenuePaid.bind(this);
    this.handleSizeChange = this.handleSizeChange.bind(this);
    const style = WortiseBanner.computeStyle(props.adSize);
    this.state = {
      style
    };
  }
  componentDidUpdate(prevProps) {
    const prevAdSize = prevProps.adSize || _RNWortiseAdSize.default.HEIGHT_50;
    const nextAdSize = this.props.adSize || _RNWortiseAdSize.default.HEIGHT_50;
    if (prevAdSize.width !== nextAdSize.width || prevAdSize.height !== nextAdSize.height || prevAdSize.type !== nextAdSize.type) {
      const style = WortiseBanner.computeStyle(this.props.adSize);
      this.setState({
        style
      });
    }
  }
  handleFailedToLoad(event) {
    if (this.props.onFailedToLoad) {
      this.props.onFailedToLoad(unwrap(event));
    }
  }
  handleRevenuePaid(event) {
    if (this.props.onRevenuePaid) {
      this.props.onRevenuePaid(unwrap(event));
    }
  }
  handleSizeChange(event) {
    const {
      height,
      width
    } = event.nativeEvent;
    this.setState({
      style: {
        height,
        width
      }
    });
    if (this.props.onSizeChange) {
      this.props.onSizeChange(event);
    }
  }
  loadAd() {
    const reactTag = (0, _reactNative.findNodeHandle)(this.ref.current);
    if (reactTag != null) {
      bannerUIManager.dispatchViewManagerCommand(reactTag, 'loadAd', []);
    }
  }
  render() {
    const adSize = this.props.adSize || _RNWortiseAdSize.default.HEIGHT_50;
    return /*#__PURE__*/_react.default.createElement(RNWortiseBanner, _extends({}, this.props, {
      adSize: adSize,
      onFailedToLoad: this.handleFailedToLoad,
      onRevenuePaid: this.handleRevenuePaid,
      onSizeChange: this.handleSizeChange,
      ref: this.ref,
      style: [this.props.style, this.state.style]
    }));
  }
  static computeStyle(adSize) {
    const size = adSize || _RNWortiseAdSize.default.HEIGHT_50;
    const style = {};
    if (size.height > 0) {
      style.height = size.height;
    }
    style.width = size.width > 0 ? size.width : '100%';
    return style;
  }
}
const RNWortiseBanner = (0, _reactNative.requireNativeComponent)('RNWortiseBanner');
var _default = exports.default = WortiseBanner;
//# sourceMappingURL=WortiseBanner.js.map