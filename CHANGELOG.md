## Unreleased

- Fullscreen modules support multiple ad units through `createForAdUnit()`, with separate state and event listeners per ad unit
- Added `isDestroyed` to app open, interstitial and rewarded ads
- Added `reloadOnDismissed` for interstitial and rewarded ads, reusing the last request parameters when loading the next ad

- Wortise Android SDK updated to version 1.9.0-beta01
- Wortise iOS SDK updated to version 1.9.0-beta.1

- Android: requires Android Gradle Plugin 8.9.1+, compileSdk 36 and minSdk 24
- **Breaking:** raised the minimum supported versions to React Native 0.81.5, React 19.1 and, optionally, Expo SDK 54 (`react-native`, `react`, `expo` and `@expo/config-plugins` peer dependencies)
- Android: banner events use React Native's event dispatcher, for compatibility with newer React Native versions
- Banner `onFailedToLoad` and `onRevenuePaid` listeners now receive the data directly, as their types declare (it is still available in `nativeEvent` too)
- Android: a banner is now destroyed when its component is unmounted, instead of when the activity is destroyed
- iOS: fixed an error when loading App Open, interstitial and rewarded ads without request parameters
- Fullscreen ads (interstitial, rewarded and app open) expire and are refreshed automatically: new `reloadAd()` and `setAutoRefresh()` methods and `onInterstitialRefreshed`, `onRewardedRefreshed` and `onAppOpenRefreshed` events
- Ad preloaders for interstitial, rewarded and app open ads: `startPreload()` with `bufferSize` and `requestParameters` options, `pollAd()`, `isAdAvailable()`, `getNumAdsAvailable()`, `destroyPreload()` and `destroyAllPreloads()` on each fullscreen module, with preloaded, failed to preload and exhausted events
- The Expo config plugin adds the CocoaPods sources that WortiseSDK needs to the Podfile
- Migrated to the Google Mobile Ads Next-gen SDK on Android. It cannot be used in the same app as `play-services-ads`: exclude `play-services-ads` and `play-services-ads-lite` from any other dependency that brings them
- Android: native ad views lay out the views added after rendering, such as the AdChoices icon of Google ads

## 1.8.1

- Wortise iOS SDK updated to version 1.8.1
- Raised the minimum iOS version to 15.0 (required by the DT Exchange and Meta mediation adapters)

## 1.8.0

- Wortise Android SDK updated to version 1.8.0
- Wortise iOS SDK updated to version 1.8.0
- Support for native ads
- Collapsible banner support
- Added cooldown methods
- Updated the Kotlin version and Maven repositories
- Various improvements and fixes
