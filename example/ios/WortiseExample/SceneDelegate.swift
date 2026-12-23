import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import UIKit

class SceneDelegate: RCTDefaultReactNativeFactoryDelegate, UIWindowSceneDelegate {

    var reactNativeFactory: RCTReactNativeFactory?

    var window: UIWindow?


    override func bundleURL() -> URL? {
        #if DEBUG
        RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
        #else
        Bundle.main.url(forResource: "main", withExtension: "jsbundle")
        #endif
    }

    func scene(
        _ scene: UIScene,
        willConnectTo session: UISceneSession,
        options connectionOptions: UIScene.ConnectionOptions
    ) {
        guard let windowScene = scene as? UIWindowScene else {
            return
        }

        dependencyProvider = RCTAppDependencyProvider()
        reactNativeFactory = RCTReactNativeFactory(delegate: self)

        window = UIWindow(windowScene: windowScene)

        reactNativeFactory?.startReactNative(
            withModuleName: "WortiseExample",
            in: window,
            initialProperties: ["testMode": UserDefaults.standard.bool(forKey: "testMode")],
            connectionOptions: connectionOptions
        )
    }
}
