import Foundation
import React
import WortiseSDK

@objc(RNWortiseRewarded)
class RNWortiseRewarded: RCTEventEmitter {

    fileprivate static let EVENT_ADS_EXHAUSTED     = "onRewardedAdsExhausted"
    fileprivate static let EVENT_AD_PRELOADED      = "onRewardedAdPreloaded"
    fileprivate static let EVENT_CLICKED           = "onRewardedClicked"
    fileprivate static let EVENT_COMPLETED         = "onRewardedCompleted"
    fileprivate static let EVENT_DISMISSED         = "onRewardedDismissed"
    fileprivate static let EVENT_FAILED_TO_LOAD    = "onRewardedFailedToLoad"
    fileprivate static let EVENT_FAILED_TO_PRELOAD = "onRewardedFailedToPreload"
    fileprivate static let EVENT_FAILED_TO_SHOW    = "onRewardedFailedToShow"
    fileprivate static let EVENT_IMPRESSION        = "onRewardedImpression"
    fileprivate static let EVENT_LOADED            = "onRewardedLoaded"
    fileprivate static let EVENT_REFRESHED         = "onRewardedRefreshed"
    fileprivate static let EVENT_REVENUE_PAID      = "onRewardedRevenuePaid"
    fileprivate static let EVENT_SHOWN             = "onRewardedShown"


    fileprivate var rewardedAd: WARewardedAd?


    override static func requiresMainQueueSetup() -> Bool {
        return false
    }


    override func supportedEvents() -> [String]! {
        return [
            RNWortiseRewarded.EVENT_ADS_EXHAUSTED,
            RNWortiseRewarded.EVENT_AD_PRELOADED,
            RNWortiseRewarded.EVENT_CLICKED,
            RNWortiseRewarded.EVENT_COMPLETED,
            RNWortiseRewarded.EVENT_DISMISSED,
            RNWortiseRewarded.EVENT_FAILED_TO_LOAD,
            RNWortiseRewarded.EVENT_FAILED_TO_PRELOAD,
            RNWortiseRewarded.EVENT_FAILED_TO_SHOW,
            RNWortiseRewarded.EVENT_IMPRESSION,
            RNWortiseRewarded.EVENT_LOADED,
            RNWortiseRewarded.EVENT_REFRESHED,
            RNWortiseRewarded.EVENT_REVENUE_PAID,
            RNWortiseRewarded.EVENT_SHOWN
        ]
    }
    

    @objc(cooldownRemainingMs:reject:)
    func cooldownRemainingMs(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(Int((self?.rewardedAd?.cooldownRemaining ?? 0) * 1000))
        }
    }

    @objc
    func destroy() {
        DispatchQueue.main.async { [weak self] in
            self?.rewardedAd?.destroy()
            self?.rewardedAd = nil
        }
    }

    @objc
    func destroyAllPreloads() {
        DispatchQueue.main.async {
            WARewardedAdPreloader.destroyAll()
        }
    }

    @objc(destroyPreload:resolve:reject:)
    func destroyPreload(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            resolve(WARewardedAdPreloader.destroy(adUnitId: adUnitId))
        }
    }

    @objc(getNumAdsAvailable:resolve:reject:)
    func getNumAdsAvailable(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            resolve(WARewardedAdPreloader.numAdsAvailable(adUnitId: adUnitId))
        }
    }

    @objc(isAvailable:reject:)
    func isAvailable(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.rewardedAd?.isAvailable ?? false)
        }
    }

    @objc(isInCooldown:reject:)
    func isInCooldown(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.rewardedAd?.isInCooldown ?? false)
        }
    }

    @objc(isShowing:reject:)
    func isShowing(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.rewardedAd?.isShowing ?? false)
        }
    }

    @objc(loadAd:)
    func loadAd(_ requestParameters: NSDictionary?) {
        DispatchQueue.main.async { [weak self] in

            let parameters = WARequestParameters.from(requestParameters)

            self?.rewardedAd?.loadAd(parameters: parameters)
        }
    }

    @objc(pollAd:resolve:reject:)
    func pollAd(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self, let ad = WARewardedAdPreloader.pollAd(adUnitId: adUnitId) else {
                resolve(false)
                return
            }

            self.rewardedAd?.destroy()

            self.rewardedAd = ad
            self.rewardedAd?.delegate = self

            resolve(true)
        }
    }

    @objc(reloadAd:)
    func reloadAd(_ requestParameters: NSDictionary?) {
        DispatchQueue.main.async { [weak self] in

            let parameters = WARequestParameters.from(requestParameters)

            self?.rewardedAd?.reloadAd(parameters: parameters)
        }
    }

    @objc(setAdUnitId:)
    func setAdUnitId(_ adUnitId: String) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self else {
                return
            }

            self.rewardedAd?.destroy()

            self.rewardedAd = WARewardedAd(adUnitId: adUnitId)
            self.rewardedAd?.delegate = self
        }
    }

    @objc(setAutoRefresh:)
    func setAutoRefresh(_ autoRefresh: Bool) {
        DispatchQueue.main.async { [weak self] in
            self?.rewardedAd?.autoRefresh = autoRefresh
        }
    }

    @objc(showAd:reject:)
    func showAd(_ resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let rewardedAd = self?.rewardedAd,
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            rewardedAd.showAd(from: controller)

            resolve(true)
        }
    }

    @objc(startPreload:options:resolve:reject:)
    func startPreload(_ adUnitId: String, options: NSDictionary?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            let started = WARewardedAdPreloader.start(
                adUnitId:      adUnitId,
                configuration: WAPreloadConfiguration.from(options),
                delegate:      self
            )

            resolve(started)
        }
    }
}

extension RNWortiseRewarded: WARewardedDelegate {
  
    func didClick(rewardedAd: WARewardedAd) {
        sendEvent(withName: RNWortiseRewarded.EVENT_CLICKED, body: nil)
    }

    func didComplete(rewardedAd: WARewardedAd, reward: WAReward) {
        let body: [String : Any?] = [
            "amount":  reward.amount,
            "label":   reward.label,
            "success": reward.success
        ]

        sendEvent(withName: RNWortiseRewarded.EVENT_COMPLETED, body: body)
    }

    func didDismiss(rewardedAd: WARewardedAd) {
        sendEvent(withName: RNWortiseRewarded.EVENT_DISMISSED, body: nil)
    }

    func didFailToLoad(rewardedAd: WARewardedAd, error: WAAdError) {
        sendEvent(withName: RNWortiseRewarded.EVENT_FAILED_TO_LOAD, body: error.toMap())
    }

    func didFailToShow(rewardedAd: WARewardedAd, error: WAAdError) {
        sendEvent(withName: RNWortiseRewarded.EVENT_FAILED_TO_SHOW, body: error.toMap())
    }

    func didImpress(rewardedAd: WARewardedAd) {
        sendEvent(withName: RNWortiseRewarded.EVENT_IMPRESSION, body: nil)
    }

    func didLoad(rewardedAd: WARewardedAd) {
        sendEvent(withName: RNWortiseRewarded.EVENT_LOADED, body: nil)
    }

    func didPayRevenue(rewardedAd: WARewardedAd, data: WARevenueData) {
        sendEvent(withName: RNWortiseRewarded.EVENT_REVENUE_PAID, body: data.toMap())
    }

    func didRefresh(rewardedAd: WARewardedAd) {
        sendEvent(withName: RNWortiseRewarded.EVENT_REFRESHED, body: nil)
    }

    func didShow(rewardedAd: WARewardedAd) {
        sendEvent(withName: RNWortiseRewarded.EVENT_SHOWN, body: nil)
    }
}

extension RNWortiseRewarded: WAPreloadDelegate {

    func didExhaustAds(adUnitId: String) {
        sendEvent(withName: RNWortiseRewarded.EVENT_ADS_EXHAUSTED, body: ["adUnitId": adUnitId])
    }

    func didFailToPreloadAd(adUnitId: String, error: WAAdError) {
        var body = error.toMap()

        body["adUnitId"] = adUnitId

        sendEvent(withName: RNWortiseRewarded.EVENT_FAILED_TO_PRELOAD, body: body)
    }

    func didPreloadAd(adUnitId: String) {
        sendEvent(withName: RNWortiseRewarded.EVENT_AD_PRELOADED, body: ["adUnitId": adUnitId])
    }
}
