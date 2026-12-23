import RNWortiseSdk
import UIKit
import WortiseSDK

@main
class AppDelegate: UIResponder, UIApplicationDelegate {

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        WortiseNativeAds.registerFactory("sample-native", factory: SampleNativeAdViewFactory())

        return true
    }
}

class SampleNativeAdViewFactory: WortiseNativeAdViewFactory {

    func createNativeAdView() -> WANativeAdView {
        return Bundle.main.loadNibNamed("NativeAdView", owner: nil)!.first as! WANativeAdView
    }
}
