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


    private let dispatcher                       = FullscreenModuleDispatcher()
    private var instances: [String: WAAppOpenAd] = [:]
    private var ownedPreloads: Set<String>       = []
    private var selectedAdUnitId: String?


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

            let destroyed = WAAppOpenAdPreloader.destroy(adUnitId: adUnitId)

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
            resolve(WAAppOpenAdPreloader.numAdsAvailable(adUnitId: adUnitId))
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
                  let ad = WAAppOpenAdPreloader.pollAd(adUnitId: adUnitId) else {
                resolve(false)
                return
            }

            let previous = self.instances.removeValue(forKey: adUnitId)

            ad.autoRefresh = previous?.autoRefresh ?? true
            ad.autoReload  = previous?.autoReload  ?? false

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

    @objc(setAutoReload:autoReload:)
    func setAutoReload(_ adUnitId: String?, autoReload: Bool) {
        dispatcher.dispatch { [weak self] in
            self?.getAd(adUnitId)?.autoReload = autoReload
        }
    }

    @objc(showAd:resolve:reject:)
    func showAd(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in

            guard let appOpenAd = self?.getAd(adUnitId),
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            appOpenAd.showAd(from: controller)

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

            let started = WAAppOpenAdPreloader.start(
                adUnitId:      adUnitId,
                configuration: WAPreloadConfiguration.from(options),
                delegate:      self
            )

            if started {
                self.ownedPreloads.insert(adUnitId)
            }

            resolve(started)
        }
    }

    @objc(tryToShowAd:resolve:reject:)
    func tryToShowAd(
        _ adUnitId: String?,
        resolve:    @escaping RCTPromiseResolveBlock,
        reject:     @escaping RCTPromiseRejectBlock
    ) {
        dispatcher.dispatch(reject: reject) { [weak self] in

            guard let appOpenAd = self?.getAd(adUnitId),
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            appOpenAd.tryToShowAd(from: controller)

            resolve(true)
        }
    }

    private func getAd(_ adUnitId: String?) -> WAAppOpenAd? {
        guard let id = adUnitId ?? selectedAdUnitId else { return nil }

        return instances[id]
    }

    private func getOrCreateAd(_ adUnitId: String) -> WAAppOpenAd {
        if let ad = instances[adUnitId] {
            return ad
        }

        let ad              = WAAppOpenAd(adUnitId: adUnitId)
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
    }

    private func destroyOwnedPreloads() {
        for id in ownedPreloads {
            _ = WAAppOpenAdPreloader.destroy(adUnitId: id)
        }

        ownedPreloads.removeAll()
    }

    private func emitAdEvent(_ ad: WAAppOpenAd, name: String, data: Any? = nil) {
        guard !dispatcher.isInvalidated,
              let id = instances.first(where: { $0.value === ad })?.key else { return }

        sendEvent(withName: name, body: ["adUnitId": id, "data": data ?? NSNull()])
    }

    private func sendAdEvent(_ ad: WAAppOpenAd, name: String, data: Any? = nil) {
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
            selectedAdUnitId = nil

            invalidateEventEmitter()
        }
    }
}

extension RNWortiseAppOpen: WAAppOpenDelegate {

    func didClick(appOpenAd: WAAppOpenAd) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_CLICKED)
    }

    func didDismiss(appOpenAd: WAAppOpenAd) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_DISMISSED)
    }

    func didFailToLoad(appOpenAd: WAAppOpenAd, error: WAAdError) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_FAILED_TO_LOAD, data: error.toMap())
    }

    func didFailToShow(appOpenAd: WAAppOpenAd, error: WAAdError) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_FAILED_TO_SHOW, data: error.toMap())
    }

    func didImpress(appOpenAd: WAAppOpenAd) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_IMPRESSION)
    }

    func didLoad(appOpenAd: WAAppOpenAd) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_LOADED)
    }

    func didPayRevenue(appOpenAd: WAAppOpenAd, data: WARevenueData) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_REVENUE_PAID, data: data.toMap())
    }

    func didRefresh(appOpenAd: WAAppOpenAd) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_REFRESHED)
    }

    func didShow(appOpenAd: WAAppOpenAd) {
        sendAdEvent(appOpenAd, name: RNWortiseAppOpen.EVENT_SHOWN)
    }
}

extension RNWortiseAppOpen: WAPreloadDelegate {

    func didExhaustAds(adUnitId: String) {
        sendPreloadEvent(RNWortiseAppOpen.EVENT_ADS_EXHAUSTED, adUnitId: adUnitId, body: ["adUnitId": adUnitId])
    }

    func didFailToPreloadAd(adUnitId: String, error: WAAdError) {
        var body = error.toMap()

        body["adUnitId"] = adUnitId

        sendPreloadEvent(RNWortiseAppOpen.EVENT_FAILED_TO_PRELOAD, adUnitId: adUnitId, body: body)
    }

    func didPreloadAd(adUnitId: String) {
        sendPreloadEvent(RNWortiseAppOpen.EVENT_AD_PRELOADED, adUnitId: adUnitId, body: ["adUnitId": adUnitId])
    }
}
