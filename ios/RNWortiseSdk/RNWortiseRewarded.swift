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


    private let dispatcher                                       = FullscreenModuleDispatcher()
    private var instances: [String: WARewardedAd]                = [:]
    private var ownedPreloads: Set<String>                       = []
    private var preloadParameters: [String: WARequestParameters] = [:]
    private var reloadOnDismissed: Set<String>                   = []
    private var requestParameters: [String: WARequestParameters] = [:]
    private var selectedAdUnitId: String?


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


    @objc(cooldownRemainingMs:resolve:reject:)
    func cooldownRemainingMs(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in
            resolve(Int((self?.getAd(adUnitId)?.cooldownRemaining ?? 0) * 1000))
        }
    }

    @objc(createAd:)
    func createAd(_ adUnitId: String) {
        dispatcher.dispatch { [weak self] in
            _ = self?.getOrCreateAd(adUnitId)
        }
    }

    @objc(destroy:)
    func destroy(_ adUnitId: String?) {
        dispatcher.dispatch { [weak self] in
            self?.destroyAd(adUnitId)
        }
    }

    @objc
    func destroyAllPreloads() {
        dispatcher.dispatch { [weak self] in
            self?.destroyOwnedPreloads()
        }
    }

    @objc(destroyPreload:resolve:reject:)
    func destroyPreload(
        _ adUnitId: String,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in

            guard let self = self, self.ownedPreloads.remove(adUnitId) != nil else {
                resolve(false)
                return
            }

            let destroyed = WARewardedAdPreloader.destroy(adUnitId: adUnitId)

            self.preloadParameters.removeValue(forKey: adUnitId)

            resolve(destroyed)
        }
    }

    @objc(getNumAdsAvailable:resolve:reject:)
    func getNumAdsAvailable(
        _ adUnitId: String,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) {
            resolve(WARewardedAdPreloader.numAdsAvailable(adUnitId: adUnitId))
        }
    }

    @objc(isAvailable:resolve:reject:)
    func isAvailable(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in
            resolve(self?.getAd(adUnitId)?.isAvailable ?? false)
        }
    }

    @objc(isDestroyed:resolve:reject:)
    func isDestroyed(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in
            resolve(self?.getAd(adUnitId)?.isDestroyed ?? true)
        }
    }

    @objc(isInCooldown:resolve:reject:)
    func isInCooldown(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in
            resolve(self?.getAd(adUnitId)?.isInCooldown ?? false)
        }
    }

    @objc(isShowing:resolve:reject:)
    func isShowing(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in
            resolve(self?.getAd(adUnitId)?.isShowing ?? false)
        }
    }

    @objc(loadAd:requestParameters:)
    func loadAd(_ adUnitId: String?, requestParameters: NSDictionary?) {
        dispatcher.dispatch { [weak self] in

            guard let self = self,
                  let id = adUnitId ?? self.selectedAdUnitId,
                  let ad = self.instances[id] else { return }

            let parameters = WARequestParameters.from(requestParameters)

            self.requestParameters[id] = parameters

            ad.loadAd(parameters: parameters)
        }
    }

    @objc(pollAd:resolve:reject:)
    func pollAd(
        _ adUnitId: String,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in

            guard let self = self,
                  self.instances[adUnitId]?.isShowing != true,
                  let ad = WARewardedAdPreloader.pollAd(adUnitId: adUnitId) else {
                resolve(false)
                return
            }

            let previous = self.instances.removeValue(forKey: adUnitId)

            ad.autoRefresh                   = previous?.autoRefresh ?? true
            self.requestParameters[adUnitId] = self.preloadParameters[adUnitId]

            previous?.delegate = nil
            previous?.destroy()

            ad.delegate              = self
            self.instances[adUnitId] = ad

            resolve(true)
        }
    }

    @objc(reloadAd:requestParameters:)
    func reloadAd(_ adUnitId: String?, requestParameters: NSDictionary?) {
        dispatcher.dispatch { [weak self] in

            guard let self = self,
                  let id = adUnitId ?? self.selectedAdUnitId,
                  let ad = self.instances[id] else { return }

            let parameters = WARequestParameters.from(requestParameters)

            self.requestParameters[id] = parameters

            ad.reloadAd(parameters: parameters)
        }
    }

    @objc(setAdUnitId:)
    func setAdUnitId(_ adUnitId: String) {
        dispatcher.dispatch { [weak self] in

            guard let self = self else {
                return
            }

            self.selectedAdUnitId = adUnitId

            _ = self.getOrCreateAd(adUnitId)
        }
    }

    @objc(setAutoRefresh:autoRefresh:)
    func setAutoRefresh(_ adUnitId: String?, autoRefresh: Bool) {
        dispatcher.dispatch { [weak self] in
            self?.getAd(adUnitId)?.autoRefresh = autoRefresh
        }
    }

    @objc(setReloadOnDismissed:enabled:)
    func setReloadOnDismissed(_ adUnitId: String?, enabled: Bool) {
        dispatcher.dispatch { [weak self] in
            guard let self = self, let id = adUnitId ?? self.selectedAdUnitId else { return }

            if enabled {
                self.reloadOnDismissed.insert(id)
            } else {
                self.reloadOnDismissed.remove(id)
            }
        }
    }

    @objc(showAd:resolve:reject:)
    func showAd(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in

            guard let rewardedAd = self?.getAd(adUnitId),
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            rewardedAd.showAd(from: controller)

            resolve(true)
        }
    }

    @objc(startPreload:options:resolve:reject:)
    func startPreload(
        _ adUnitId: String,
        options:    NSDictionary?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in

            guard let self = self else {
                resolve(false)
                return
            }

            let configuration = WAPreloadConfiguration.from(options)

            let started = WARewardedAdPreloader.start(
                adUnitId:      adUnitId,
                configuration: configuration,
                delegate:      self
            )

            if started {
                self.ownedPreloads.insert(adUnitId)
                self.preloadParameters[adUnitId] = configuration.parameters
            }

            resolve(started)
        }
    }

    private func getAd(_ adUnitId: String?) -> WARewardedAd? {
        guard let id = adUnitId ?? selectedAdUnitId else { return nil }

        return instances[id]
    }

    private func getOrCreateAd(_ adUnitId: String) -> WARewardedAd {
        if let ad = instances[adUnitId] {
            return ad
        }

        let ad              = WARewardedAd(adUnitId: adUnitId)
        ad.delegate         = self
        instances[adUnitId] = ad

        return ad
    }

    private func destroyAd(_ adUnitId: String?) {
        guard let id = adUnitId ?? selectedAdUnitId else { return }

        if selectedAdUnitId == id {
            selectedAdUnitId = nil
        }

        let ad       = instances.removeValue(forKey: id)
        ad?.delegate = nil
        ad?.destroy()

        reloadOnDismissed.remove(id)
        requestParameters.removeValue(forKey: id)
    }

    private func destroyOwnedPreloads() {
        for id in ownedPreloads {
            _ = WARewardedAdPreloader.destroy(adUnitId: id)
        }

        ownedPreloads.removeAll()
        preloadParameters.removeAll()
    }

    private func emitAdEvent(_ ad: WARewardedAd, name: String, data: Any? = nil) {
        guard !dispatcher.isInvalidated,
              let id = instances.first(where: { $0.value === ad })?.key else { return }

        sendEvent(withName: name, body: ["adUnitId": id, "data": data ?? NSNull()])
    }

    private func sendAdEvent(_ ad: WARewardedAd, name: String, data: Any? = nil) {
        dispatcher.dispatch { [weak self] in
            self?.emitAdEvent(ad, name: name, data: data)
        }
    }

    private func sendPreloadEvent(_ name: String, adUnitId: String, body: Any) {
        dispatcher.dispatch { [weak self] in

            guard let self = self,
                  self.ownedPreloads.contains(adUnitId),
                  !self.dispatcher.isInvalidated else { return }

            self.sendEvent(withName: name, body: body)
        }
    }

    private func invalidateEventEmitter() {
        super.invalidate()
    }

    override func invalidate() {
        dispatcher.invalidate { [self] in

            for id in Array(instances.keys) {
                destroyAd(id)
            }

            destroyOwnedPreloads()
            requestParameters.removeAll()
            reloadOnDismissed.removeAll()
            selectedAdUnitId = nil

            invalidateEventEmitter()
        }
    }
}

extension RNWortiseRewarded: WARewardedDelegate {

    func didClick(rewardedAd: WARewardedAd) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_CLICKED)
    }

    func didComplete(rewardedAd: WARewardedAd, reward: WAReward) {
        let body: [String: Any?] = [
            "amount":  reward.amount,
            "label":   reward.label,
            "success": reward.success
        ]

        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_COMPLETED, data: body)
    }

    func didDismiss(rewardedAd: WARewardedAd) {
        dispatcher.dispatch { [weak self] in

            guard let self = self else { return }

            self.emitAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_DISMISSED)

            guard let id = self.instances.first(where: { $0.value === rewardedAd })?.key,
                  self.reloadOnDismissed.contains(id) else { return }

            rewardedAd.loadAd(parameters: self.requestParameters[id])
        }
    }

    func didFailToLoad(rewardedAd: WARewardedAd, error: WAAdError) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_FAILED_TO_LOAD, data: error.toMap())
    }

    func didFailToShow(rewardedAd: WARewardedAd, error: WAAdError) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_FAILED_TO_SHOW, data: error.toMap())
    }

    func didImpress(rewardedAd: WARewardedAd) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_IMPRESSION)
    }

    func didLoad(rewardedAd: WARewardedAd) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_LOADED)
    }

    func didPayRevenue(rewardedAd: WARewardedAd, data: WARevenueData) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_REVENUE_PAID, data: data.toMap())
    }

    func didRefresh(rewardedAd: WARewardedAd) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_REFRESHED)
    }

    func didShow(rewardedAd: WARewardedAd) {
        sendAdEvent(rewardedAd, name: RNWortiseRewarded.EVENT_SHOWN)
    }
}

extension RNWortiseRewarded: WAPreloadDelegate {

    func didExhaustAds(adUnitId: String) {
        sendPreloadEvent(RNWortiseRewarded.EVENT_ADS_EXHAUSTED, adUnitId: adUnitId, body: ["adUnitId": adUnitId])
    }

    func didFailToPreloadAd(adUnitId: String, error: WAAdError) {
        var body = error.toMap()

        body["adUnitId"] = adUnitId

        sendPreloadEvent(RNWortiseRewarded.EVENT_FAILED_TO_PRELOAD, adUnitId: adUnitId, body: body)
    }

    func didPreloadAd(adUnitId: String) {
        sendPreloadEvent(RNWortiseRewarded.EVENT_AD_PRELOADED, adUnitId: adUnitId, body: ["adUnitId": adUnitId])
    }
}
