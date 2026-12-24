package com.wortise.ads.react

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.wortise.ads.AdError
import com.wortise.ads.RequestParameters
import com.wortise.ads.RevenueData
import com.wortise.ads.interstitial.InterstitialAd
import com.wortise.ads.interstitial.InterstitialAdPreloader
import com.wortise.ads.preload.PreloadListener
import com.wortise.ads.react.extensions.toPreloadConfiguration
import com.wortise.ads.react.extensions.toRequestParameters
import com.wortise.ads.react.extensions.toWritableMap

class RNWortiseInterstitial(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), InterstitialAd.Listener, LifecycleEventListener {

  private val dispatcher = FullscreenModuleDispatcher()

  private val eventEmitter by lazy {
    reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
  }

  private val instances     = mutableMapOf<String, InterstitialAd>()
  private val ownedPreloads = mutableSetOf<String>()

  private val preloadListener = object : PreloadListener {

    override fun onAdFailedToPreload(adUnitId: String, error: AdError) {
      sendEvent(EVENT_FAILED_TO_PRELOAD) {
        error.toWritableMap().also {
          it.putString("adUnitId", adUnitId)
        }
      }
    }

    override fun onAdPreloaded(adUnitId: String) {
      sendEvent(EVENT_AD_PRELOADED) { adUnitIdMap(adUnitId) }
    }

    override fun onAdsExhausted(adUnitId: String) {
      sendEvent(EVENT_ADS_EXHAUSTED) { adUnitIdMap(adUnitId) }
    }
  }

  private val preloadParameters         = mutableMapOf<String, RequestParameters>()
  private val reloadOnDismissed         = mutableSetOf<String>()
  private val requestParameters         = mutableMapOf<String, RequestParameters>()
  private var selectedAdUnitId: String? = null


  init {
    reactContext.addLifecycleEventListener(this)
  }


  override fun getName(): String = "RNWortiseInterstitial"

  @ReactMethod
  fun addListener(eventName: String) {}

  @ReactMethod
  fun cooldownRemainingMs(
    adUnitId: String?,
    promise:  Promise
  ) {
    dispatcher.dispatch(promise) {
      promise.resolve(getAd(adUnitId)?.cooldownRemainingMs?.toDouble() ?: 0.0)
    }
  }

  @ReactMethod
  fun createAd(adUnitId: String?) {
    dispatcher.dispatch {
      val id = dispatcher.validateAdUnitId(adUnitId) ?: return@dispatch

      getOrCreateAd(id)
    }
  }

  @ReactMethod
  fun destroy(adUnitId: String?) {
    dispatcher.dispatch { destroyAd(adUnitId) }
  }

  @ReactMethod
  fun destroyAllPreloads() {
    dispatcher.dispatch { destroyOwnedPreloads() }
  }

  @ReactMethod
  fun destroyPreload(adUnitId: String?, promise: Promise) {
    dispatcher.dispatch(promise) {
      val id = dispatcher.validateAdUnitId(adUnitId, promise) ?: return@dispatch

      val destroyed = id in ownedPreloads && InterstitialAdPreloader.destroy(id)

      ownedPreloads.remove(id)
      preloadParameters.remove(id)

      promise.resolve(destroyed)
    }
  }

  @ReactMethod
  fun getNumAdsAvailable(adUnitId: String?, promise: Promise) {
    dispatcher.dispatch(promise) {
      val id = dispatcher.validateAdUnitId(adUnitId, promise) ?: return@dispatch

      promise.resolve(InterstitialAdPreloader.getNumAdsAvailable(id))
    }
  }

  @ReactMethod
  fun isAvailable(
    adUnitId: String?,
    promise:  Promise
  ) {
    dispatcher.dispatch(promise) {
      promise.resolve(getAd(adUnitId)?.isAvailable == true)
    }
  }

  @ReactMethod
  fun isDestroyed(
    adUnitId: String?,
    promise:  Promise
  ) {
    dispatcher.dispatch(promise) {
      promise.resolve(getAd(adUnitId)?.isDestroyed ?: true)
    }
  }

  @ReactMethod
  fun isInCooldown(
    adUnitId: String?,
    promise:  Promise
  ) {
    dispatcher.dispatch(promise) {
      promise.resolve(getAd(adUnitId)?.isInCooldown == true)
    }
  }

  @ReactMethod
  fun isShowing(
    adUnitId: String?,
    promise:  Promise
  ) {
    dispatcher.dispatch(promise) {
      promise.resolve(getAd(adUnitId)?.isShowing == true)
    }
  }

  @ReactMethod
  fun loadAd(adUnitId: String?, requestParameters: ReadableMap?) {
    dispatcher.dispatch {
      val id = adUnitId ?: selectedAdUnitId ?: run {
        dispatcher.missingAd(null)
        return@dispatch
      }

      val ad = instances[id] ?: run {
        dispatcher.missingAd(id)
        return@dispatch
      }

      val parameters = requestParameters.toRequestParameters()

      this.requestParameters[id] = parameters

      ad.loadAd(parameters)
    }
  }

  @ReactMethod
  fun pollAd(adUnitId: String?, promise: Promise) {
    dispatcher.dispatch(promise) {
      val id = dispatcher.validateAdUnitId(adUnitId, promise) ?: return@dispatch

      if (instances[id]?.isShowing == true) {
        promise.resolve(false)
        return@dispatch
      }

      val ad = InterstitialAdPreloader.pollAd(id) ?: run {
        promise.resolve(false)
        return@dispatch
      }

      val previous = instances[id]

      ad.autoRefresh        = previous?.autoRefresh ?: true
      requestParameters[id] = preloadParameters[id] ?: RequestParameters()

      ad.listener   = this
      instances[id] = ad

      previous?.listener = null

      if (previous != null) {
        dispatcher.cleanUp {
          previous.destroy()
        }
      }

      promise.resolve(true)
    }
  }

  @ReactMethod
  fun reloadAd(adUnitId: String?, requestParameters: ReadableMap?) {
    dispatcher.dispatch {
      val id = adUnitId ?: selectedAdUnitId ?: run {
        dispatcher.missingAd(null)
        return@dispatch
      }

      val ad = instances[id] ?: run {
        dispatcher.missingAd(id)
        return@dispatch
      }

      val parameters = requestParameters.toRequestParameters()

      this.requestParameters[id] = parameters

      ad.reloadAd(parameters)
    }
  }

  @ReactMethod
  fun removeListeners(count: Int) {}

  @ReactMethod
  fun setAdUnitId(adUnitId: String?) {
    dispatcher.dispatch {
      val id = dispatcher.validateAdUnitId(adUnitId) ?: return@dispatch

      selectedAdUnitId = id

      getOrCreateAd(id)
    }
  }

  @ReactMethod
  fun setAutoRefresh(adUnitId: String?, autoRefresh: Boolean) {
    dispatcher.dispatch {
      getAd(adUnitId)?.autoRefresh = autoRefresh
    }
  }

  @ReactMethod
  fun setReloadOnDismissed(adUnitId: String?, enabled: Boolean) {
    dispatcher.dispatch {
      val id = adUnitId ?: selectedAdUnitId ?: return@dispatch

      if (enabled) reloadOnDismissed.add(id) else reloadOnDismissed.remove(id)
    }
  }

  @ReactMethod
  fun showAd(adUnitId: String?, promise: Promise) {
    dispatcher.dispatch(promise) {
      val interstitialAd = getAd(adUnitId)

      if (interstitialAd == null) {
        promise.resolve(false)
        return@dispatch
      }

      val currentActivity = reactApplicationContext.currentActivity

      currentActivity?.let(interstitialAd::showAd) ?: interstitialAd.showAd()

      promise.resolve(true)
    }
  }

  @ReactMethod
  fun startPreload(adUnitId: String?, options: ReadableMap?, promise: Promise) {
    dispatcher.dispatch(promise) {
      val id = dispatcher.validateAdUnitId(adUnitId, promise) ?: return@dispatch

      val configuration = options.toPreloadConfiguration()

      val started = InterstitialAdPreloader.start(
        context       = reactApplicationContext,
        adUnitId      = id,
        configuration = configuration,
        listener      = preloadListener
      )

      if (started) {
        ownedPreloads.add(id)
        preloadParameters[id] = configuration.parameters ?: RequestParameters()
      }

      promise.resolve(started)
    }
  }


  private fun adUnitIdMap(adUnitId: String) = Arguments.createMap().also {
    it.putString("adUnitId", adUnitId)
  }

  private fun destroyOwnedPreloads() {
    ownedPreloads.toList().forEach { id ->
      dispatcher.cleanUp {
        InterstitialAdPreloader.destroy(id)
        ownedPreloads.remove(id)
        preloadParameters.remove(id)
      }
    }
  }

  private fun destroyAd(adUnitId: String?) {
    val id = adUnitId ?: selectedAdUnitId ?: return

    if (selectedAdUnitId == id) {
      selectedAdUnitId = null
    }

    val ad = instances.remove(id)

    reloadOnDismissed.remove(id)
    requestParameters.remove(id)

    ad?.listener = null

    ad?.destroy()
  }

  private fun getAd(adUnitId: String?): InterstitialAd? {
    val id = adUnitId ?: selectedAdUnitId ?: return null

    return instances[id]
  }

  private fun getOrCreateAd(adUnitId: String): InterstitialAd {
    return instances.getOrPut(adUnitId) {
      InterstitialAd(
        reactApplicationContext.currentActivity ?: reactApplicationContext,
        adUnitId
      ).also {
        it.listener = this
      }
    }
  }

  private fun emitAdEvent(
    ad:        InterstitialAd,
    eventName: String,
    data:      WritableMap? = null
  ) {
    val id = instances.entries.firstOrNull { it.value === ad }?.key ?: return

    val params = adUnitIdMap(id).also {
      it.putMap("data", data)
    }

    emitEvent(eventName, params)
  }

  private fun emitEvent(
    eventName: String,
    params:    WritableMap? = null
  ) {
    if (dispatcher.isInvalidated || !reactApplicationContext.hasActiveReactInstance()) {
      return
    }

    eventEmitter.emit(eventName, params)
  }

  private fun sendAdEvent(
    ad:        InterstitialAd,
    eventName: String,
    data:      () -> WritableMap? = { null }
  ) {
    dispatcher.dispatch { emitAdEvent(ad, eventName, data()) }
  }

  private fun sendEvent(eventName: String, params: () -> WritableMap) {
    dispatcher.dispatch { emitEvent(eventName, params()) }
  }

  override fun onHostDestroy() {
    dispatcher.dispatch {
      instances.keys.toList().forEach { id ->
        dispatcher.cleanUp {
          destroyAd(id)
        }
      }
    }
  }

  override fun invalidate() {
    if (!dispatcher.invalidate {
      instances.keys.toList().forEach { id ->
        dispatcher.cleanUp {
          destroyAd(id)
        }
      }

      destroyOwnedPreloads()
      preloadParameters.clear()
      requestParameters.clear()
      reloadOnDismissed.clear()
      selectedAdUnitId = null
    }) {
      return
    }

    reactApplicationContext.removeLifecycleEventListener(this)

    super.invalidate()
  }

  override fun onHostPause() {}

  override fun onHostResume() {}

  override fun onInterstitialClicked(ad: InterstitialAd) {
    sendAdEvent(ad, EVENT_CLICKED)
  }

  override fun onInterstitialDismissed(ad: InterstitialAd) {
    dispatcher.dispatch {
      emitAdEvent(ad, EVENT_DISMISSED)

      val id = instances.entries.firstOrNull { it.value === ad }?.key ?: return@dispatch

      if (id in reloadOnDismissed) {
        ad.loadAd(requestParameters[id])
      }
    }
  }

  override fun onInterstitialFailedToLoad(ad: InterstitialAd, error: AdError) {
    sendAdEvent(ad, EVENT_FAILED_TO_LOAD) { error.toWritableMap() }
  }

  override fun onInterstitialFailedToShow(ad: InterstitialAd, error: AdError) {
    sendAdEvent(ad, EVENT_FAILED_TO_SHOW) { error.toWritableMap() }
  }

  override fun onInterstitialImpression(ad: InterstitialAd) {
    sendAdEvent(ad, EVENT_IMPRESSION)
  }

  override fun onInterstitialLoaded(ad: InterstitialAd) {
    sendAdEvent(ad, EVENT_LOADED)
  }

  override fun onInterstitialRefreshed(ad: InterstitialAd) {
    sendAdEvent(ad, EVENT_REFRESHED)
  }

  override fun onInterstitialRevenuePaid(ad: InterstitialAd, data: RevenueData) {
    sendAdEvent(ad, EVENT_REVENUE_PAID) { data.toWritableMap() }
  }

  override fun onInterstitialShown(ad: InterstitialAd) {
    sendAdEvent(ad, EVENT_SHOWN)
  }


  companion object {
    const val EVENT_ADS_EXHAUSTED     = "onInterstitialAdsExhausted"
    const val EVENT_AD_PRELOADED      = "onInterstitialAdPreloaded"
    const val EVENT_CLICKED           = "onInterstitialClicked"
    const val EVENT_DISMISSED         = "onInterstitialDismissed"
    const val EVENT_FAILED_TO_LOAD    = "onInterstitialFailedToLoad"
    const val EVENT_FAILED_TO_PRELOAD = "onInterstitialFailedToPreload"
    const val EVENT_FAILED_TO_SHOW    = "onInterstitialFailedToShow"
    const val EVENT_IMPRESSION        = "onInterstitialImpression"
    const val EVENT_LOADED            = "onInterstitialLoaded"
    const val EVENT_REFRESHED         = "onInterstitialRefreshed"
    const val EVENT_REVENUE_PAID      = "onInterstitialRevenuePaid"
    const val EVENT_SHOWN             = "onInterstitialShown"
  }
}
