package com.wortise.ads.react

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.UiThreadUtil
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

  private val eventEmitter by lazy {
    reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
  }

  private val instances = mutableMapOf<String, InterstitialAd>()

  private val preloadListener = object : PreloadListener {

    override fun onAdFailedToPreload(adUnitId: String, error: AdError) {
      val params = error.toWritableMap().also {
        it.putString("adUnitId", adUnitId)
      }

      sendEvent(EVENT_FAILED_TO_PRELOAD, params)
    }

    override fun onAdPreloaded(adUnitId: String) {
      sendEvent(EVENT_AD_PRELOADED, adUnitIdMap(adUnitId))
    }

    override fun onAdsExhausted(adUnitId: String) {
      sendEvent(EVENT_ADS_EXHAUSTED, adUnitIdMap(adUnitId))
    }
  }

  private val preloadParameters = mutableMapOf<String, RequestParameters>()

  private val reloadOnDismissed = mutableSetOf<String>()

  private val requestParameters = mutableMapOf<String, RequestParameters>()

  private var selectedAdUnitId: String? = null


  init {
    reactContext.addLifecycleEventListener(this)
  }


  override fun getName(): String = "RNWortiseInterstitial"

  @ReactMethod
  fun addListener(eventName: String) {}

  @ReactMethod
  fun cooldownRemainingMs(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(getAd(adUnitId)?.cooldownRemainingMs?.toDouble() ?: 0.0)
    }
  }

  @ReactMethod
  fun createAd(adUnitId: String) {
    UiThreadUtil.runOnUiThread {
      getOrCreateAd(adUnitId)
    }
  }

  @ReactMethod
  fun destroy(adUnitId: String?) {
    UiThreadUtil.runOnUiThread { destroyAd(adUnitId) }
  }

  @ReactMethod
  fun destroyAllPreloads() {
    UiThreadUtil.runOnUiThread {
      InterstitialAdPreloader.destroyAll()
      preloadParameters.clear()
    }
  }

  @ReactMethod
  fun destroyPreload(adUnitId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val destroyed = InterstitialAdPreloader.destroy(adUnitId)

      if (destroyed) preloadParameters.remove(adUnitId)

      promise.resolve(destroyed)
    }
  }

  @ReactMethod
  fun getNumAdsAvailable(adUnitId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(InterstitialAdPreloader.getNumAdsAvailable(adUnitId))
    }
  }

  @ReactMethod
  fun isAvailable(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(getAd(adUnitId)?.isAvailable == true)
    }
  }

  @ReactMethod
  fun isDestroyed(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(getAd(adUnitId)?.isDestroyed ?: true)
    }
  }

  @ReactMethod
  fun isInCooldown(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(getAd(adUnitId)?.isInCooldown == true)
    }
  }

  @ReactMethod
  fun isShowing(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(getAd(adUnitId)?.isShowing == true)
    }
  }

  @ReactMethod
  fun loadAd(adUnitId: String?, requestParameters: ReadableMap?) {
    UiThreadUtil.runOnUiThread {
      val id = adUnitId ?: selectedAdUnitId ?: return@runOnUiThread

      val ad = instances[id] ?: return@runOnUiThread

      val parameters = requestParameters.toRequestParameters()

      this.requestParameters[id] = parameters

      ad.loadAd(parameters)
    }
  }

  @ReactMethod
  fun pollAd(adUnitId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val ad = InterstitialAdPreloader.pollAd(adUnitId) ?: run {
        promise.resolve(false)
        return@runOnUiThread
      }

      val previous = instances.remove(adUnitId)

      ad.autoRefresh = previous?.autoRefresh ?: true
      requestParameters[adUnitId] = preloadParameters[adUnitId] ?: RequestParameters()

      previous?.listener = null
      previous?.destroy()

      ad.listener = this
      instances[adUnitId] = ad

      promise.resolve(true)
    }
  }

  @ReactMethod
  fun reloadAd(adUnitId: String?, requestParameters: ReadableMap?) {
    UiThreadUtil.runOnUiThread {
      val id = adUnitId ?: selectedAdUnitId ?: return@runOnUiThread

      val ad = instances[id] ?: return@runOnUiThread

      val parameters = requestParameters.toRequestParameters()

      this.requestParameters[id] = parameters

      ad.reloadAd(parameters)
    }
  }

  @ReactMethod
  fun removeListeners(count: Int) {}

  @ReactMethod
  fun setAdUnitId(adUnitId: String) {
    UiThreadUtil.runOnUiThread {
      selectedAdUnitId = adUnitId

      getOrCreateAd(adUnitId)
    }
  }

  @ReactMethod
  fun setAutoRefresh(adUnitId: String?, autoRefresh: Boolean) {
    UiThreadUtil.runOnUiThread {
      getAd(adUnitId)?.autoRefresh = autoRefresh
    }
  }

  @ReactMethod
  fun setReloadOnDismissed(adUnitId: String?, enabled: Boolean) {
    UiThreadUtil.runOnUiThread {
      val id = adUnitId ?: selectedAdUnitId ?: return@runOnUiThread

      if (enabled) reloadOnDismissed.add(id) else reloadOnDismissed.remove(id)
    }
  }

  @ReactMethod
  fun showAd(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val interstitialAd = getAd(adUnitId)

      if (interstitialAd == null) {
        promise.resolve(false)
        return@runOnUiThread
      }

      val currentActivity = reactApplicationContext.currentActivity

      currentActivity?.let(interstitialAd::showAd) ?: interstitialAd.showAd()

      promise.resolve(true)
    }
  }

  @ReactMethod
  fun startPreload(adUnitId: String, options: ReadableMap?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val configuration = options.toPreloadConfiguration()
      val started = InterstitialAdPreloader.start(
        context       = reactApplicationContext,
        adUnitId      = adUnitId,
        configuration = configuration,
        listener      = preloadListener
      )

      if (started) {
        preloadParameters[adUnitId] = configuration.parameters ?: RequestParameters()
      }

      promise.resolve(started)
    }
  }


  private fun adUnitIdMap(adUnitId: String) = Arguments.createMap().also {
    it.putString("adUnitId", adUnitId)
  }

  private fun destroyAd(adUnitId: String?) {
    val id = adUnitId ?: selectedAdUnitId ?: return

    instances.remove(id)?.also {
      it.listener = null
      it.destroy()
    }

    reloadOnDismissed.remove(id)
    requestParameters.remove(id)
  }

  private fun getAd(adUnitId: String?): InterstitialAd? {
    val id = adUnitId ?: selectedAdUnitId ?: return null

    return instances[id]
  }

  private fun getOrCreateAd(adUnitId: String): InterstitialAd {
    return instances.getOrPut(adUnitId) {
      InterstitialAd(reactApplicationContext.currentActivity ?: reactApplicationContext, adUnitId).also {
        it.listener = this
      }
    }
  }

  private fun sendAdEvent(ad: InterstitialAd, eventName: String, data: WritableMap? = null) {
    val id = instances.entries.firstOrNull { it.value === ad }?.key ?: return

    val params = adUnitIdMap(id).also { it.putMap("data", data) }

    sendEvent(eventName, params)
  }

  private fun sendEvent(eventName: String, params: WritableMap? = null) {
    eventEmitter.emit(eventName, params)
  }

  override fun onHostDestroy() {
    UiThreadUtil.runOnUiThread {
      instances.keys.toList().forEach { destroyAd(it) }
    }
  }

  override fun invalidate() {
    UiThreadUtil.runOnUiThread {
      instances.keys.toList().forEach { destroyAd(it) }

      InterstitialAdPreloader.destroyAll()
      preloadParameters.clear()
      requestParameters.clear()
      reloadOnDismissed.clear()
      selectedAdUnitId = null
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
    sendAdEvent(ad, EVENT_DISMISSED)

    val id = instances.entries.firstOrNull { it.value === ad }?.key ?: return

    if (id in reloadOnDismissed) {
      ad.loadAd(requestParameters[id])
    }
  }

  override fun onInterstitialFailedToLoad(ad: InterstitialAd, error: AdError) {
    sendAdEvent(ad, EVENT_FAILED_TO_LOAD, error.toWritableMap())
  }

  override fun onInterstitialFailedToShow(ad: InterstitialAd, error: AdError) {
    sendAdEvent(ad, EVENT_FAILED_TO_SHOW, error.toWritableMap())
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
    sendAdEvent(ad, EVENT_REVENUE_PAID, data.toWritableMap())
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
