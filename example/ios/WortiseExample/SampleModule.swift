import AdSupport
import AppTrackingTransparency
import GoogleMobileAds
import React
import UIKit

@objc(SampleModule)
class SampleModule: NSObject {

    private var trackingStatus: String {
        switch ATTrackingManager.trackingAuthorizationStatus {
        case .authorized:    return "authorized"
        case .denied:        return "denied"
        case .notDetermined: return "not determined"
        case .restricted:    return "restricted"
        @unknown default:    return "unknown"
        }
    }


    @objc
    static func requiresMainQueueSetup() -> Bool {
        return false
    }


    @objc
    func copyToClipboard(_ text: String) {
        DispatchQueue.main.async { UIPasteboard.general.string = text }
    }

    @objc(getAdvertisingId:reject:)
    func getAdvertisingId(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        let isAuthorized = ATTrackingManager.trackingAuthorizationStatus == .authorized

        let values: [String: Any] = [
            "detail": "Tracking: \(trackingStatus)",
            "id":     isAuthorized ? ASIdentifierManager.shared().advertisingIdentifier.uuidString : NSNull()
        ]

        resolve(values)
    }

    @objc(openAdInspector:reject:)
    func openAdInspector(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            MobileAds.shared.presentAdInspector(from: RCTPresentedViewController()) { error in
                guard let error = error else {
                    resolve(nil)
                    return
                }

                reject("AD_INSPECTOR", error.localizedDescription, error)
            }
        }
    }

    @objc(requestTracking:reject:)
    func requestTracking(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            guard UIApplication.shared.applicationState == .active else {
                var observer: NSObjectProtocol?

                observer = NotificationCenter.default.addObserver(
                    forName: UIApplication.didBecomeActiveNotification,
                    object:  nil,
                    queue:   .main
                ) { [weak self] _ in
                    observer.map(NotificationCenter.default.removeObserver)

                    self?.requestTracking(resolve, reject: reject)
                }

                return
            }

            ATTrackingManager.requestTrackingAuthorization { _ in resolve(nil) }
        }
    }
}
