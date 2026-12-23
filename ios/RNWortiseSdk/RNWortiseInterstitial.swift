import Foundation
import React
import WortiseSDK

@objc(RNWortiseInterstitial)
class RNWortiseInterstitial: RCTEventEmitter {

    fileprivate static let EVENT_ADS_EXHAUSTED     = "onInterstitialAdsExhausted"
    fileprivate static let EVENT_AD_PRELOADED      = "onInterstitialAdPreloaded"
    fileprivate static let EVENT_CLICKED           = "onInterstitialClicked"
    fileprivate static let EVENT_DISMISSED         = "onInterstitialDismissed"
    fileprivate static let EVENT_FAILED_TO_LOAD    = "onInterstitialFailedToLoad"
    fileprivate static let EVENT_FAILED_TO_PRELOAD = "onInterstitialFailedToPreload"
    fileprivate static let EVENT_FAILED_TO_SHOW    = "onInterstitialFailedToShow"
    fileprivate static let EVENT_IMPRESSION        = "onInterstitialImpression"
    fileprivate static let EVENT_LOADED            = "onInterstitialLoaded"
    fileprivate static let EVENT_REFRESHED         = "onInterstitialRefreshed"
    fileprivate static let EVENT_REVENUE_PAID      = "onInterstitialRevenuePaid"
    fileprivate static let EVENT_SHOWN             = "onInterstitialShown"


    private var instances: [String: WAInterstitialAd] = [:]

    private var preloadParameters: [String: WARequestParameters] = [:]

    private var reloadOnDismissed: Set<String> = []

    private var requestParameters: [String: WARequestParameters] = [:]

    private var selectedAdUnitId: String?


    override static func requiresMainQueueSetup() -> Bool {
        return false
    }


    override func supportedEvents() -> [String]! {
        return [
            RNWortiseInterstitial.EVENT_ADS_EXHAUSTED,
            RNWortiseInterstitial.EVENT_AD_PRELOADED,
            RNWortiseInterstitial.EVENT_CLICKED,
            RNWortiseInterstitial.EVENT_DISMISSED,
            RNWortiseInterstitial.EVENT_FAILED_TO_LOAD,
            RNWortiseInterstitial.EVENT_FAILED_TO_PRELOAD,
            RNWortiseInterstitial.EVENT_FAILED_TO_SHOW,
            RNWortiseInterstitial.EVENT_IMPRESSION,
            RNWortiseInterstitial.EVENT_LOADED,
            RNWortiseInterstitial.EVENT_REFRESHED,
            RNWortiseInterstitial.EVENT_REVENUE_PAID,
            RNWortiseInterstitial.EVENT_SHOWN
        ]
    }


    @objc(cooldownRemainingMs:resolve:reject:)
    func cooldownRemainingMs(_ adUnitId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(Int((self?.getAd(adUnitId)?.cooldownRemaining ?? 0) * 1000))
        }
    }

    @objc(createAd:)
    func createAd(_ adUnitId: String) {
        DispatchQueue.main.async { [weak self] in
            _ = self?.getOrCreateAd(adUnitId)
        }
    }

    @objc(destroy:)
    func destroy(_ adUnitId: String?) {
        DispatchQueue.main.async { [weak self] in
            self?.destroyAd(adUnitId)
        }
    }

    @objc
    func destroyAllPreloads() {
        DispatchQueue.main.async { [weak self] in
            WAInterstitialAdPreloader.destroyAll()
            self?.preloadParameters.removeAll()
        }
    }

    @objc(destroyPreload:resolve:reject:)
    func destroyPreload(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            let destroyed = WAInterstitialAdPreloader.destroy(adUnitId: adUnitId)

            if destroyed {
                self?.preloadParameters.removeValue(forKey: adUnitId)
            }

            resolve(destroyed)
        }
    }

    @objc(getNumAdsAvailable:resolve:reject:)
    func getNumAdsAvailable(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            resolve(WAInterstitialAdPreloader.numAdsAvailable(adUnitId: adUnitId))
        }
    }

    @objc(isAvailable:resolve:reject:)
    func isAvailable(_ adUnitId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.getAd(adUnitId)?.isAvailable ?? false)
        }
    }

    @objc(isDestroyed:resolve:reject:)
    func isDestroyed(_ adUnitId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.getAd(adUnitId)?.isDestroyed ?? true)
        }
    }

    @objc(isInCooldown:resolve:reject:)
    func isInCooldown(_ adUnitId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.getAd(adUnitId)?.isInCooldown ?? false)
        }
    }

    @objc(isShowing:resolve:reject:)
    func isShowing(_ adUnitId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in
            resolve(self?.getAd(adUnitId)?.isShowing ?? false)
        }
    }

    @objc(loadAd:requestParameters:)
    func loadAd(_ adUnitId: String?, requestParameters: NSDictionary?) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self, let id = adUnitId ?? self.selectedAdUnitId,
                  let ad = self.instances[id] else { return }

            let parameters = WARequestParameters.from(requestParameters)

            self.requestParameters[id] = parameters

            ad.loadAd(parameters: parameters)
        }
    }

    @objc(pollAd:resolve:reject:)
    func pollAd(_ adUnitId: String, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self, let ad = WAInterstitialAdPreloader.pollAd(adUnitId: adUnitId) else {
                resolve(false)
                return
            }

            let previous = self.instances.removeValue(forKey: adUnitId)

            ad.autoRefresh = previous?.autoRefresh ?? true
            self.requestParameters[adUnitId] = self.preloadParameters[adUnitId]

            previous?.delegate = nil
            previous?.destroy()

            ad.delegate = self
            self.instances[adUnitId] = ad

            resolve(true)
        }
    }

    @objc(reloadAd:requestParameters:)
    func reloadAd(_ adUnitId: String?, requestParameters: NSDictionary?) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self, let id = adUnitId ?? self.selectedAdUnitId,
                  let ad = self.instances[id] else { return }

            let parameters = WARequestParameters.from(requestParameters)

            self.requestParameters[id] = parameters

            ad.reloadAd(parameters: parameters)
        }
    }

    @objc(setAdUnitId:)
    func setAdUnitId(_ adUnitId: String) {
        DispatchQueue.main.async { [weak self] in

            guard let self = self else {
                return
            }

            self.selectedAdUnitId = adUnitId

            _ = self.getOrCreateAd(adUnitId)
        }
    }

    @objc(setAutoRefresh:autoRefresh:)
    func setAutoRefresh(_ adUnitId: String?, autoRefresh: Bool) {
        DispatchQueue.main.async { [weak self] in
            self?.getAd(adUnitId)?.autoRefresh = autoRefresh
        }
    }

    @objc(setReloadOnDismissed:enabled:)
    func setReloadOnDismissed(_ adUnitId: String?, enabled: Bool) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let id = adUnitId ?? self.selectedAdUnitId else { return }

            if enabled {
                self.reloadOnDismissed.insert(id)
            } else {
                self.reloadOnDismissed.remove(id)
            }
        }
    }

    @objc(showAd:resolve:reject:)
    func showAd(_ adUnitId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            guard let interstitialAd = self?.getAd(adUnitId),
                  let controller = RCTPresentedViewController() else {
                resolve(false)
                return
            }

            interstitialAd.showAd(from: controller)

            resolve(true)
        }
    }

    @objc(startPreload:options:resolve:reject:)
    func startPreload(_ adUnitId: String, options: NSDictionary?, resolve: @escaping RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        DispatchQueue.main.async { [weak self] in

            let configuration = WAPreloadConfiguration.from(options)
            let started = WAInterstitialAdPreloader.start(
                adUnitId:      adUnitId,
                configuration: configuration,
                delegate:      self
            )

            if started {
                self?.preloadParameters[adUnitId] = configuration.parameters
            }

            resolve(started)
        }
    }

    private func getAd(_ adUnitId: String?) -> WAInterstitialAd? {
        guard let id = adUnitId ?? selectedAdUnitId else { return nil }

        return instances[id]
    }

    private func getOrCreateAd(_ adUnitId: String) -> WAInterstitialAd {
        if let ad = instances[adUnitId] { return ad }

        let ad = WAInterstitialAd(adUnitId: adUnitId)
        ad.delegate = self
        instances[adUnitId] = ad

        return ad
    }

    private func destroyAd(_ adUnitId: String?) {
        guard let id = adUnitId ?? selectedAdUnitId else { return }

        let ad = instances.removeValue(forKey: id)
        ad?.delegate = nil
        ad?.destroy()
        reloadOnDismissed.remove(id)
        requestParameters.removeValue(forKey: id)
    }

    private func sendAdEvent(_ ad: WAInterstitialAd, name: String, data: Any? = nil) {
        guard let id = instances.first(where: { $0.value === ad })?.key else { return }

        sendEvent(withName: name, body: ["adUnitId": id, "data": data ?? NSNull()])
    }

    override func invalidate() {
        DispatchQueue.main.async { [self] in
            for id in Array(instances.keys) {
                destroyAd(id)
            }

            WAInterstitialAdPreloader.destroyAll()
            preloadParameters.removeAll()
            requestParameters.removeAll()
            reloadOnDismissed.removeAll()
            selectedAdUnitId = nil
        }

        super.invalidate()
    }
}

extension RNWortiseInterstitial: WAInterstitialDelegate {

    func didClick(interstitialAd: WAInterstitialAd) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_CLICKED)
    }

    func didDismiss(interstitialAd: WAInterstitialAd) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_DISMISSED)

        guard let id = instances.first(where: { $0.value === interstitialAd })?.key,
              reloadOnDismissed.contains(id) else { return }

        interstitialAd.loadAd(parameters: requestParameters[id])
    }

    func didFailToLoad(interstitialAd: WAInterstitialAd, error: WAAdError) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_FAILED_TO_LOAD, data: error.toMap())
    }

    func didFailToShow(interstitialAd: WAInterstitialAd, error: WAAdError) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_FAILED_TO_SHOW, data: error.toMap())
    }

    func didImpress(interstitialAd: WAInterstitialAd) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_IMPRESSION)
    }

    func didLoad(interstitialAd: WAInterstitialAd) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_LOADED)
    }

    func didPayRevenue(interstitialAd: WAInterstitialAd, data: WARevenueData) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_REVENUE_PAID, data: data.toMap())
    }

    func didRefresh(interstitialAd: WAInterstitialAd) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_REFRESHED)
    }

    func didShow(interstitialAd: WAInterstitialAd) {
        sendAdEvent(interstitialAd, name: RNWortiseInterstitial.EVENT_SHOWN)
    }
}

extension RNWortiseInterstitial: WAPreloadDelegate {

    func didExhaustAds(adUnitId: String) {
        sendEvent(withName: RNWortiseInterstitial.EVENT_ADS_EXHAUSTED, body: ["adUnitId": adUnitId])
    }

    func didFailToPreloadAd(adUnitId: String, error: WAAdError) {
        var body = error.toMap()

        body["adUnitId"] = adUnitId

        sendEvent(withName: RNWortiseInterstitial.EVENT_FAILED_TO_PRELOAD, body: body)
    }

    func didPreloadAd(adUnitId: String) {
        sendEvent(withName: RNWortiseInterstitial.EVENT_AD_PRELOADED, body: ["adUnitId": adUnitId])
    }
}
