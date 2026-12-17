package com.wortise.ads.react

import android.app.Activity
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

  private var interstitialAd: InterstitialAd? = null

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


  init {
    reactContext.addLifecycleEventListener(this)
  }


  override fun getName(): String = "RNWortiseInterstitial"

  @ReactMethod
  fun addListener(eventName: String) {}

  @ReactMethod
  fun cooldownRemainingMs(promise: Promise) {
    promise.resolve(interstitialAd?.cooldownRemainingMs?.toDouble() ?: 0.0)
  }

  @ReactMethod
  fun destroy() {
    interstitialAd?.destroy()
    interstitialAd = null
  }

  @ReactMethod
  fun destroyAllPreloads() {
    InterstitialAdPreloader.destroyAll()
  }

  @ReactMethod
  fun destroyPreload(adUnitId: String, promise: Promise) {
    promise.resolve(InterstitialAdPreloader.destroy(adUnitId))
  }

  @ReactMethod
  fun getNumAdsAvailable(adUnitId: String, promise: Promise) {
    promise.resolve(InterstitialAdPreloader.getNumAdsAvailable(adUnitId))
  }

  @ReactMethod
  fun isAvailable(promise: Promise) {
    promise.resolve(interstitialAd?.isAvailable == true)
  }

  @ReactMethod
  fun isInCooldown(promise: Promise) {
    promise.resolve(interstitialAd?.isInCooldown == true)
  }

  @ReactMethod
  fun isShowing(promise: Promise) {
    promise.resolve(interstitialAd?.isShowing == true)
  }

  @ReactMethod
  fun loadAd(requestParameters: ReadableMap?) {
    val parameters = requestParameters.toRequestParameters()

    interstitialAd?.loadAd(parameters)
  }

  @ReactMethod
  fun pollAd(adUnitId: String, promise: Promise) {
    val ad = InterstitialAdPreloader.pollAd(adUnitId) ?: run {
      promise.resolve(false)
      return
    }

    destroy()

    interstitialAd = ad.also {
      it.listener = this
    }

    promise.resolve(true)
  }

  @ReactMethod
  fun reloadAd(requestParameters: ReadableMap?) {
    val parameters = requestParameters.toRequestParameters()

    interstitialAd?.reloadAd(parameters)
  }

  @ReactMethod
  fun removeListeners(count: Int) {}

  @ReactMethod
  fun setAdUnitId(adUnitId: String) {
    destroy()

    interstitialAd = InterstitialAd(reactApplicationContext.currentActivity ?: reactApplicationContext, adUnitId).also {
      it.listener = this
    }
  }

  @ReactMethod
  fun setAutoRefresh(autoRefresh: Boolean) {
    interstitialAd?.autoRefresh = autoRefresh
  }

  @ReactMethod
  fun showAd(promise: Promise) {
    val interstitialAd = interstitialAd

    if (interstitialAd == null) {
      promise.resolve(false)
      return
    }

    val currentActivity = reactApplicationContext.currentActivity

    currentActivity?.let(interstitialAd::showAd) ?: interstitialAd.showAd()

    promise.resolve(true)
  }

  @ReactMethod
  fun startPreload(adUnitId: String, options: ReadableMap?, promise: Promise) {
    val started = InterstitialAdPreloader.start(
      context       = reactApplicationContext,
      adUnitId      = adUnitId,
      configuration = options.toPreloadConfiguration(),
      listener      = preloadListener
    )

    promise.resolve(started)
  }


  private fun adUnitIdMap(adUnitId: String) = Arguments.createMap().also {
    it.putString("adUnitId", adUnitId)
  }

  private fun sendEvent(eventName: String, params: WritableMap? = null) {
    eventEmitter.emit(eventName, params)
  }


  override fun onHostDestroy() {
    destroy()
  }

  override fun onHostPause() {}

  override fun onHostResume() {}

  override fun onInterstitialClicked(ad: InterstitialAd) {
    sendEvent(EVENT_CLICKED)
  }

  override fun onInterstitialDismissed(ad: InterstitialAd) {
    sendEvent(EVENT_DISMISSED)
  }

  override fun onInterstitialFailedToLoad(ad: InterstitialAd, error: AdError) {
    sendEvent(EVENT_FAILED_TO_LOAD, error.toWritableMap())
  }

  override fun onInterstitialFailedToShow(ad: InterstitialAd, error: AdError) {
    sendEvent(EVENT_FAILED_TO_SHOW, error.toWritableMap())
  }

  override fun onInterstitialImpression(ad: InterstitialAd) {
    sendEvent(EVENT_IMPRESSION)
  }

  override fun onInterstitialLoaded(ad: InterstitialAd) {
    sendEvent(EVENT_LOADED)
  }

  override fun onInterstitialRefreshed(ad: InterstitialAd) {
    sendEvent(EVENT_REFRESHED)
  }

  override fun onInterstitialRevenuePaid(ad: InterstitialAd, data: RevenueData) {
    sendEvent(EVENT_REVENUE_PAID, data.toWritableMap())
  }

  override fun onInterstitialShown(ad: InterstitialAd) {
    sendEvent(EVENT_SHOWN)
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
