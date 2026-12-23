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
import com.wortise.ads.RevenueData
import com.wortise.ads.appopen.AppOpenAd
import com.wortise.ads.appopen.AppOpenAdPreloader
import com.wortise.ads.preload.PreloadListener
import com.wortise.ads.react.extensions.toPreloadConfiguration
import com.wortise.ads.react.extensions.toRequestParameters
import com.wortise.ads.react.extensions.toWritableMap

class RNWortiseAppOpen(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), AppOpenAd.Listener, LifecycleEventListener {

  private val eventEmitter by lazy {
    reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
  }

  private val instances = mutableMapOf<String, AppOpenAd>()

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

  private var selectedAdUnitId: String? = null


  init {
    reactContext.addLifecycleEventListener(this)
  }


  override fun getName(): String = "RNWortiseAppOpen"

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
      AppOpenAdPreloader.destroyAll()
    }
  }

  @ReactMethod
  fun destroyPreload(adUnitId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(AppOpenAdPreloader.destroy(adUnitId))
    }
  }

  @ReactMethod
  fun getNumAdsAvailable(adUnitId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      promise.resolve(AppOpenAdPreloader.getNumAdsAvailable(adUnitId))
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

      ad.loadAd(parameters)
    }
  }

  @ReactMethod
  fun pollAd(adUnitId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val ad = AppOpenAdPreloader.pollAd(adUnitId) ?: run {
        promise.resolve(false)
        return@runOnUiThread
      }

      val previous = instances.remove(adUnitId)

      ad.autoRefresh = previous?.autoRefresh ?: true
      ad.autoReload = previous?.autoReload ?: false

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
  fun setAutoReload(adUnitId: String?, autoReload: Boolean) {
    UiThreadUtil.runOnUiThread {
      getAd(adUnitId)?.autoReload = autoReload
    }
  }

  @ReactMethod
  fun showAd(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val appOpenAd = getAd(adUnitId)

      if (appOpenAd == null) {
        promise.resolve(false)
        return@runOnUiThread
      }

      val currentActivity = reactApplicationContext.currentActivity

      currentActivity?.let(appOpenAd::showAd) ?: appOpenAd.showAd()

      promise.resolve(true)
    }
  }

  @ReactMethod
  fun startPreload(adUnitId: String, options: ReadableMap?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val started = AppOpenAdPreloader.start(
        context       = reactApplicationContext,
        adUnitId      = adUnitId,
        configuration = options.toPreloadConfiguration(),
        listener      = preloadListener
      )

      promise.resolve(started)
    }
  }

  @ReactMethod
  fun tryToShowAd(adUnitId: String?, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val appOpenAd = getAd(adUnitId)

      if (appOpenAd == null) {
        promise.resolve(false)
        return@runOnUiThread
      }

      val currentActivity = reactApplicationContext.currentActivity

      appOpenAd.tryToShowAd(currentActivity)

      promise.resolve(true)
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
  }

  private fun getAd(adUnitId: String?): AppOpenAd? {
    val id = adUnitId ?: selectedAdUnitId ?: return null

    return instances[id]
  }

  private fun getOrCreateAd(adUnitId: String): AppOpenAd {
    return instances.getOrPut(adUnitId) {
      AppOpenAd(reactApplicationContext.currentActivity ?: reactApplicationContext, adUnitId).also {
        it.listener = this
      }
    }
  }

  private fun sendAdEvent(ad: AppOpenAd, eventName: String, data: WritableMap? = null) {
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

      AppOpenAdPreloader.destroyAll()
      selectedAdUnitId = null
    }

    reactApplicationContext.removeLifecycleEventListener(this)

    super.invalidate()
  }

  override fun onHostPause() {}

  override fun onHostResume() {}

  override fun onAppOpenClicked(ad: AppOpenAd) {
    sendAdEvent(ad, EVENT_CLICKED)
  }

  override fun onAppOpenDismissed(ad: AppOpenAd) {
    sendAdEvent(ad, EVENT_DISMISSED)
  }

  override fun onAppOpenFailedToLoad(ad: AppOpenAd, error: AdError) {
    sendAdEvent(ad, EVENT_FAILED_TO_LOAD, error.toWritableMap())
  }

  override fun onAppOpenFailedToShow(ad: AppOpenAd, error: AdError) {
    sendAdEvent(ad, EVENT_FAILED_TO_SHOW, error.toWritableMap())
  }

  override fun onAppOpenImpression(ad: AppOpenAd) {
    sendAdEvent(ad, EVENT_IMPRESSION)
  }

  override fun onAppOpenLoaded(ad: AppOpenAd) {
    sendAdEvent(ad, EVENT_LOADED)
  }

  override fun onAppOpenRefreshed(ad: AppOpenAd) {
    sendAdEvent(ad, EVENT_REFRESHED)
  }

  override fun onAppOpenRevenuePaid(ad: AppOpenAd, data: RevenueData) {
    sendAdEvent(ad, EVENT_REVENUE_PAID, data.toWritableMap())
  }

  override fun onAppOpenShown(ad: AppOpenAd) {
    sendAdEvent(ad, EVENT_SHOWN)
  }


  companion object {
    const val EVENT_ADS_EXHAUSTED     = "onAppOpenAdsExhausted"
    const val EVENT_AD_PRELOADED      = "onAppOpenAdPreloaded"
    const val EVENT_CLICKED           = "onAppOpenClicked"
    const val EVENT_DISMISSED         = "onAppOpenDismissed"
    const val EVENT_FAILED_TO_LOAD    = "onAppOpenFailedToLoad"
    const val EVENT_FAILED_TO_PRELOAD = "onAppOpenFailedToPreload"
    const val EVENT_FAILED_TO_SHOW    = "onAppOpenFailedToShow"
    const val EVENT_IMPRESSION        = "onAppOpenImpression"
    const val EVENT_LOADED            = "onAppOpenLoaded"
    const val EVENT_REFRESHED         = "onAppOpenRefreshed"
    const val EVENT_REVENUE_PAID      = "onAppOpenRevenuePaid"
    const val EVENT_SHOWN             = "onAppOpenShown"
  }
}
