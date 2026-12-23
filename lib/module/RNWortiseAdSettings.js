import { NativeModules } from 'react-native';
const {
  RNWortiseAdSettings
} = NativeModules;
export default {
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