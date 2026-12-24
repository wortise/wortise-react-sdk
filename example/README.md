# Wortise React Native example

Shows every ad format of the [Wortise React Native plugin](https://www.npmjs.com/package/@wortise/react-native-sdk), with an event log of the SDK callbacks:

- Banner (fixed size and collapsible), interstitial, rewarded and native ads
- App open ads, shown automatically when the app returns to the foreground
- User consent, child directed setting, advertising ID and Google Ad Inspector

## Run

```bash
npm install
npm run android
```

For iOS, install the pods first:

```bash
(cd ios && pod install)
npm run ios
```

The app uses the plugin source in the parent folder, so changes in `../src` are picked up by Metro. Changes in `../android` or `../ios` need a new native build.

It uses the Wortise [test ad units](https://docs.wortise.com/test-ad-units/) and the sample AdMob app IDs published by Google. Replace the asset key, the ad units and the app IDs with your own in a real app.

## Native code

- Native ads need a view factory on each platform: `SampleNativeAdViewFactory` in `android/` and `ios/`.
- `SampleModule` covers what is not part of the plugin: the advertising ID, the clipboard, Google Ad Inspector and the iOS tracking prompt.

## Tests

```bash
npm test
npm run typecheck
```

The device smoke tests load every format with the test ad units. They need Metro running (`npm start`) and run in test mode, without the permission prompts, the consent form and the app open ad.

```bash
(cd android && ./gradlew :app:connectedDebugAndroidTest)
(cd ios && xcodebuild test -workspace WortiseExample.xcworkspace -scheme WortiseExample -destination 'platform=iOS Simulator,name=<device>')
```
