import Foundation
import React
import WortiseSDK

@objc(RNWortiseAppOpen)
class RNWortiseAppOpen: RCTEventEmitter {

    fileprivate static let EVENT_ADS_EXHAUSTED     = "onAppOpenAdsExhausted"
    fileprivate static let EVENT_AD_PRELOADED      = "onAppOpenAdPreloaded"
    fileprivate static let EVENT_CLICKED           = "onAppOpenClicked"
    fileprivate static let EVENT_DISMISSED         = "onAppOpenDismissed"
    fileprivate static let EVENT_FAILED_TO_LOAD    = "onAppOpenFailedToLoad"
    fileprivate static let EVENT_FAILED_TO_PRELOAD = "onAppOpenFailedToPreload"
    fileprivate static let EVENT_FAILED_TO_SHOW    = "onAppOpenFailedToShow"
    fileprivate static let EVENT_IMPRESSION        = "onAppOpenImpression"
    fileprivate static let EVENT_LOADED            = "onAppOpenLoaded"
    fileprivate static let EVENT_REFRESHED         = "onAppOpenRefreshed"
    fileprivate static let EVENT_REVENUE_PAID      = "onAppOpenRevenuePaid"
    fileprivate static let EVENT_SHOWN             = "onAppOpenShown"


    fileprivate var appOpenAd: WAAppOpenAd?


    override static func requiresMainQueueSetup() -> Bool {
        return false
    }


    override func supportedEvents() -> [String]! {
        return [
            RNWortiseAppOpen.EVENT_ADS_EXHAUSTED,
            RNWortiseAppOpen.EVENT_AD_PRELOADED,
            RNWortiseAppOpen.EVENT_CLICKED,
            RNWortiseAppOpen.EVENT_DISMISSED,
            RNWortiseAppOpen.EVENT_FAILED_TO_LOAD,
            RNWortiseAppOpen.EVENT_FAILED_TO_PRELOAD,
            RNWortiseAppOpen.EVENT_FAILED_TO_SHOW,
            RNWortiseAppOpen.EVENT_IMPRESSION,
            RNWortiseAppOpen.EVENT_LOADED,
            RNWortiseAppOpen.EVENT_REFRESHED,
            RNWortiseAppOpen.EVENT_REVENUE_PAID,
            RNWortiseAppOpen.EVENT_SHOWN
        ]
    }
    

    @objc(cooldownRemainingMs:reject:)
    func cooldownRemainingMs(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(Int((self?.appOpenAd?.cooldownRemaining ?? 0) * 1000))
        }
    }

    @objc
    func destroy() {
        DispatchQueue.main.async { [weak self] in
            self?.appOpenAd?.destroy()
            self?.appOpenAd = nil
        }
    }

    @objc
    func destroyAllPreloads() {
        DispatchQueue.main.async {
            WAAppOpenAdPreloader.destroyAll()
        }
    }

    @objc(destroyPreload:resolve:reject:)
    func destroyPreload(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            resolve(WAAppOpenAdPreloader.destroy(adUnitId: adUnitId))
        }
    }

    @objc(getNumAdsAvailable:resolve:reject:)
    func getNumAdsAvailable(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            resolve(WAAppOpenAdPreloader.numAdsAvailable(adUnitId: adUnitId))
        }
    }

    @objc(isAvailable:reject:)
    func isAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.appOpenAd?.isAvailable ?? false)
        }
    }

    @objc(isInCooldown:reject:)
    func isInCooldown(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.appOpenAd?.isInCooldown ?? false)
        }
    }

    @objc(isShowing:reject:)
    func isShowing(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.appOpenAd?.isShowing ?? false)
        }
    }

    @objc(loadAd:)
    func loadAd(_ requestParameters: NSDictionary?) {
        DispatchQueue.main.async { [weak self] in

            let parameters = WARequestParameters.from(requestParameters)

            self?.appOpenAd?.loadAd(parameters: parameters)
        }
    }

    @objc(pollAd:resolve:reject:)
    func pollAd(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self, let ad = WAAppOpenAdPreloader.pollAd(adUnitId: adUnitId) else {
                resolve(false)
                return
            }

            self.appOpenAd?.destroy()

            self.appOpenAd = ad
            self.appOpenAd?.delegate = self

            resolve(true)
        }
    }

    @objc(reloadAd:)
    func reloadAd(_ requestParameters: NSDictionary?) {
        DispatchQueue.main.async { [weak self] in

            let parameters = WARequestParameters.from(requestParameters)

            self?.appOpenAd?.reloadAd(parameters: parameters)
        }
    }

    @objc(setAdUnitId:)
    func setAdUnitId(_ adUnitId: String) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self else {
                return
            }

            self.appOpenAd?.destroy()

            self.appOpenAd = WAAppOpenAd(adUnitId: adUnitId)
            self.appOpenAd?.delegate = self
        }
    }

    @objc(setAutoRefresh:)
    func setAutoRefresh(_ autoRefresh: Bool) {
        DispatchQueue.main.async { [weak self] in
            self?.appOpenAd?.autoRefresh = autoRefresh
        }
    }

    @objc(setAutoReload:)
    func setAutoReload(_ autoReload: Bool) {
        DispatchQueue.main.async { [weak self] in
            self?.appOpenAd?.autoReload = autoReload
        }
    }

    @objc(showAd:reject:)
    func showAd(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let appOpenAd = self?.appOpenAd,
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            appOpenAd.showAd(from: controller)

            resolve(true)
        }
    }

    @objc(startPreload:options:resolve:reject:)
    func startPreload(_ adUnitId: String, options: NSDictionary?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            let started = WAAppOpenAdPreloader.start(
                adUnitId:      adUnitId,
                configuration: WAPreloadConfiguration.from(options),
                delegate:      self
            )

            resolve(started)
        }
    }

    @objc(tryToShowAd:reject:)
    func tryToShowAd(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let appOpenAd = self?.appOpenAd,
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            appOpenAd.tryToShowAd(from: controller)

            resolve(true)
        }
    }
}

extension RNWortiseAppOpen: WAAppOpenDelegate {
  
    func didClick(appOpenAd: WAAppOpenAd) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_CLICKED, body: nil)
    }

    func didDismiss(appOpenAd: WAAppOpenAd) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_DISMISSED, body: nil)
    }

    func didFailToLoad(appOpenAd: WAAppOpenAd, error: WAAdError) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_FAILED_TO_LOAD, body: error.toMap())
    }

    func didFailToShow(appOpenAd: WAAppOpenAd, error: WAAdError) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_FAILED_TO_SHOW, body: error.toMap())
    }

    func didImpress(appOpenAd: WAAppOpenAd) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_IMPRESSION, body: nil)
    }

    func didLoad(appOpenAd: WAAppOpenAd) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_LOADED, body: nil)
    }

    func didPayRevenue(appOpenAd: WAAppOpenAd, data: WARevenueData) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_REVENUE_PAID, body: data.toMap())
    }

    func didRefresh(appOpenAd: WAAppOpenAd) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_REFRESHED, body: nil)
    }

    func didShow(appOpenAd: WAAppOpenAd) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_SHOWN, body: nil)
    }
}

extension RNWortiseAppOpen: WAPreloadDelegate {

    func didExhaustAds(adUnitId: String) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_ADS_EXHAUSTED, body: ["adUnitId": adUnitId])
    }

    func didFailToPreloadAd(adUnitId: String, error: WAAdError) {
        var body = error.toMap()

        body["adUnitId"] = adUnitId

        sendEvent(withName: RNWortiseAppOpen.EVENT_FAILED_TO_PRELOAD, body: body)
    }

    func didPreloadAd(adUnitId: String) {
        sendEvent(withName: RNWortiseAppOpen.EVENT_AD_PRELOADED, body: ["adUnitId": adUnitId])
    }
}
