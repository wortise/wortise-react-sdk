package com.wortise.ads.react

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.UiThreadUtil
import com.wortise.ads.WortiseLog
import java.util.concurrent.atomic.AtomicBoolean

internal class FullscreenModuleDispatcher {

  private val invalidated = AtomicBoolean(false)

  val isInvalidated: Boolean
    get() = invalidated.get()

  fun dispatch(promise: Promise? = null, operation: () -> Unit) {
    UiThreadUtil.runOnUiThread {
      if (isInvalidated) {
        promise?.reject("E_MODULE_INVALIDATED", "The native module is no longer active")
        return@runOnUiThread
      }

      try {
        operation()
      } catch (exception: Exception) {
        if (promise != null) {
          promise.reject("E_FULLSCREEN_AD_OPERATION", exception)
        } else {
          WortiseLog.e("Fullscreen ad operation failed", exception)
        }
      }
    }
  }

  fun invalidate(cleanup: () -> Unit): Boolean {
    if (!invalidated.compareAndSet(false, true)) return false

    UiThreadUtil.runOnUiThread {
      cleanUp(cleanup)
    }

    return true
  }

  fun missingAd(adUnitId: String?) {
    WortiseLog.w("Fullscreen ad instance not found for ad unit $adUnitId")
  }

  fun cleanUp(operation: () -> Unit) {
    try {
      operation()
    } catch (exception: Exception) {
      WortiseLog.e("Fullscreen ad cleanup failed", exception)
    }
  }

  fun validateAdUnitId(adUnitId: String?, promise: Promise? = null): String? {
    if (adUnitId != null) return adUnitId

    if (promise != null) {
      promise.reject("E_INVALID_AD_UNIT_ID", "Ad unit ID must be a string")
    } else {
      WortiseLog.w("Ad unit ID must be a string")
    }

    return null
  }
}
