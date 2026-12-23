# Wortise SDK for React Native

[![npm package](https://img.shields.io/npm/v/@wortise/react-native-sdk.svg)](https://www.npmjs.com/package/@wortise/react-native-sdk)

Integrate Wortise advertising into React Native applications using the native Wortise SDKs for Android and iOS.

Supports React Native CLI and Expo projects through the Expo config plugin.

## Requirements

Host applications must meet the requirements of the Wortise native SDKs and their React Native or Expo toolchain.

| Platform            | Requirement                                               |
| ------------------- | --------------------------------------------------------- |
| Android             | `minSdk` 24 and `compileSdk` 36 or later                  |
| Android build tools | Android Gradle Plugin 8.9.1+, Gradle 8.11.1+, Kotlin 2.2+ |
| iOS                 | Deployment target iOS 15.0+                               |
| Expo SDK 58         | Node.js 22.13+                                            |

See the [Wortise integration requirements](https://docs.wortise.com/react-native/sdk-integration/#requirements).

## Compatibility

| Package        | Supported range       |
| -------------- | --------------------- |
| `react-native` | `>=0.81.5`            |
| `react`        | `>=19.1`              |
| `expo`         | `>=54` (optional)     |

`expo` and `@expo/config-plugins` are optional peer dependencies. **React Native CLI projects do not require Expo.**

For Expo, use the React Native and React versions associated with your Expo SDK. See the [Expo version documentation](https://docs.expo.dev/versions/latest/).

## Installation

Install the package in your application:

```sh
npm install @wortise/react-native-sdk
```

### Expo

The native Wortise modules require an Expo development build; they do not run in Expo Go.

Add the Wortise config plugin and your Google Mobile Ads application IDs to `app.json`:

```json
{
  "expo": {
    "plugins": [
      [
        "@wortise/react-native-sdk",
        {
          "androidGoogleAppId": "ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy",
          "iosGoogleAppId": "ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy"
        }
      ]
    ]
  }
}
```

The plugin configures the Android Maven repositories and Google application ID. On iOS, it adds `GADApplicationIdentifier`.

Add the identifiers from the [Wortise iOS integration guide](https://docs.wortise.com/react-native/sdk-integration/#setup-infoplist-ios) to `expo.ios.infoPlist.SKAdNetworkItems` in `app.json` before running prebuild. Use an array of objects with a `SKAdNetworkIdentifier` key and keep any entries your app already uses. See the [Expo `ios.infoPlist` reference](https://docs.expo.dev/versions/latest/config/app/#infoplist).

Generate the native projects and build your app:

```sh
npx expo prebuild
npx expo run:android
# Or, to build for iOS:
npx expo run:ios
```

After changing native configuration, rebuild the app. If Metro needs a clean restart, run `npx expo start --dev-client --clear`.

### React Native CLI

Configure the native projects manually:

1. **Android:** Add the Google Mobile Ads application ID to `android/app/src/main/AndroidManifest.xml`.
2. **iOS:** Add `GADApplicationIdentifier` and `SKAdNetworkItems` to `ios/<App>/Info.plist` using the [Wortise iOS integration guide](https://docs.wortise.com/react-native/sdk-integration/#setup-infoplist-ios).
3. **Android repositories:** If Gradle cannot resolve the ad SDK dependencies, add the required Maven repositories to the root project:

   ```text
   https://maven.wortise.com/artifactory/public
   https://artifact.bytedance.com/repository/pangle
   https://artifactory.bidmachine.io/bidmachine
   ```

Install CocoaPods dependencies for iOS:

```sh
cd ios && pod install --repo-update
```

For more details, see the [Wortise React Native integration guide](https://docs.wortise.com/react-native/sdk-integration/).

## Fullscreen ads

Use `createForAdUnit()` to work with multiple interstitial, rewarded or app open ad units. Each handle operates on its own ad unit and receives events for that unit.

```ts
import { RNWortiseInterstitial } from '@wortise/react-native-sdk';

const homeAd = RNWortiseInterstitial.createForAdUnit('HOME_AD_UNIT_ID', {
  autoRefresh: true,
  reloadOnDismissed: true,
});
const gameAd = RNWortiseInterstitial.createForAdUnit('GAME_AD_UNIT_ID');

const subscription = homeAd.addEventListener('onInterstitialLoaded', () => {
  console.log('Home interstitial loaded');
});

homeAd.loadAd({ agent: 'home' });
gameAd.loadAd();

if (await homeAd.isAvailable) {
  await homeAd.showAd();
}

// Release the ad and its event subscription when this placement is no longer needed.
subscription.remove();
homeAd.destroy();
console.log(await homeAd.isDestroyed); // true
gameAd.destroy();
```

`RNWortiseRewarded.createForAdUnit()` accepts the same options. `reloadOnDismissed` defaults to `false` and can be changed with `setReloadOnDismissed()`. When enabled, dismissing an ad loads the next one with the most recent load or reload parameters. For a polled ad, it uses the preloader's request parameters.

`RNWortiseAppOpen.createForAdUnit()` accepts `autoRefresh` and `autoReload`. Their defaults are `true` and `false`, respectively. All three formats expose `isDestroyed`, which resolves to `true` when there is no active native ad for that unit.

`showAd()` returns whether the presentation operation was requested. Use the shown or impression event to confirm presentation or an impression. App Open's `tryToShowAd()` can request a load when no ad is available, and its return value does not confirm presentation.

Handles created for the same format and `adUnitId` share the native ad and configuration. Destroying one handle's ad affects the other handles for that unit. Call `createForAdUnit()` again to create an ad after destroying it, and remove event subscriptions when they are no longer needed.

Preloaders remain available on each fullscreen module. After starting a preloader, call `handle.pollAd()` to replace that unit's current ad with a preloaded ad. It resolves to `false` if the pool is empty or the unit's ad is showing. The replacement preserves that unit's auto-refresh, auto-reload and reload-on-dismiss settings.

On Android and iOS, the module tracks the pools it starts for `destroyPreload()` and `destroyAllPreloads()`. Native pools are identified by ad unit ID.

The existing module methods remain available. `setAdUnitId()` releases the previous module ad when selecting a new unit. Ads created through `createForAdUnit()` remain available until explicitly destroyed, including when the module selects the same unit. Module-level ad listeners follow the selected unit. Module-level preload listeners receive events for every unit.

## Test a local package with Yarn

To try unpublished SDK changes in a host app, use Yarn Classic 1.x and install a tarball. This avoids Metro resolving a symlink into the SDK checkout, where the host app's `react-native` dependency may not be visible. The SDK repository's `yarn.lock` uses the Yarn 1 format.

```sh
cd /path/to/wortise-react-sdk
yarn install
yarn build
yarn build:plugin
yarn pack --filename /tmp/wortise-react-sdk-local.tgz

cd /path/to/host-app
yarn add file:/tmp/wortise-react-sdk-local.tgz
```

After installing the tarball, rebuild the native app and restart Metro. Repeat the build, pack and install steps after SDK changes. Do not keep the local tarball path as the host app's release dependency.

## Native integration notes

- **Android:** Older React Native or Expo projects may use Kotlin versions below the SDK minimum. Update the host project's Kotlin Gradle plugin, and any associated KSP version, if required by the build.
- **iOS:** When building with the iOS 27 SDK, the host app must support the `UIScene` lifecycle. Older React Native templates may need a migration; Expo 57 provides the `ios.enableSceneSupport` option through `expo-build-properties`.
- **CocoaPods:** After updating the package, reinstall pods and check `Podfile.lock` if you need to confirm which native Wortise SDK version was resolved.

For additional platform configuration, refer to the [official integration documentation](https://docs.wortise.com/react-native/sdk-integration/).

## Native build troubleshooting

### iOS: CocoaPods deployment targets (Xcode 27)

Some ad network dependencies declare deployment targets below iOS 15, which can cause compilation errors with Xcode 27.

If you encounter this issue, add the following code to your `Podfile`, **inside the existing `post_install` block**, after `react_native_post_install`:

```ruby
affected_targets = %w[
  Ads-Global-AdsGlobalSDK
  Ads-Global-TikTokBusinessSDK
  BidMachine-BidMachine
  Google-Mobile-Ads-SDK-GoogleMobileAdsResources
  GoogleUserMessagingPlatform-UserMessagingPlatformResources
  OMSDK_Appodeal-OMSDK_Appodeal
  UnityAds-UnityAdsResources
  UnityCoherenceLib-UnityCoherenceLib
  VungleAds-VungleAds
]

installer.pods_project.targets.each do |target|
  next unless affected_targets.include?(target.name)

  target.build_configurations.each do |configuration|
    minimum = configuration.build_settings['IPHONEOS_DEPLOYMENT_TARGET']

    if minimum && minimum.to_f < 15.0
      configuration.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
    end
  end
end
```

Then reinstall the pods:

```bash
cd ios
pod install
```

**Notes:**

- Do not create a second `post_install` block.
- Apply this workaround only when encountering deployment target errors.
- Pod target names may change when ad network dependencies are updated.

### Android: Kotlin and KSP compatibility

Older React Native and Expo projects may use Kotlin versions that are incompatible with the Wortise Android SDK.

If you encounter Kotlin compilation errors, update the host project's Kotlin Gradle plugin and related configuration.

The following versions have been verified to compile:

| Environment | Kotlin | Additional configuration |
| ----------- | ------ | ------------------------ |
| Expo SDK 54 | 2.3.0  | KSP 2.3.7                |

Ensure that the configured Kotlin version matches the Kotlin Gradle plugin dependency.

```groovy
ext.kspVersion = '2.3.7'
```

Rebuild the Android project after updating the toolchain.

## Documentation

- [Integration guide](https://docs.wortise.com/react-native/sdk-integration/)
- [User consent](https://docs.wortise.com/react-native/user-consent/)
- [Best practices](https://docs.wortise.com/react-native/best-practices/), with a checklist to review before publishing your app
- [Troubleshooting](https://docs.wortise.com/react-native/troubleshooting/)
- [Test ad units](https://docs.wortise.com/test-ad-units/)
- [Changelog](https://docs.wortise.com/changelog/)

## AI coding agents

The documentation is also available as plain Markdown: [`react-native-sdk.txt`](https://docs.wortise.com/_llms-txt/react-native-sdk.txt) contains every page about this module, and [`llms.txt`](https://docs.wortise.com/llms.txt) lists the rest. Read the best practices page before writing integration code.
