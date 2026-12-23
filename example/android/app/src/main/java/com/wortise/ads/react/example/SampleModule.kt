package com.wortise.ads.react.example

import android.content.ClipData
import android.content.ClipboardManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.android.libraries.ads.mobile.sdk.MobileAds
import com.wortise.ads.identifier.IdentifierManager

class SampleModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "SampleModule"


    @ReactMethod
    fun copyToClipboard(text: String) {
        val clipboard = reactContext.getSystemService(ClipboardManager::class.java)

        clipboard.setPrimaryClip(ClipData.newPlainText("Advertising ID", text))
    }

    @ReactMethod
    fun getAdvertisingId(promise: Promise) {
        val identifier = IdentifierManager.get(reactContext)

        val values = Arguments.createMap().apply {
            putString("detail", "Type: ${identifier?.type?.name ?: "n/a"}")
            putString("id",     identifier?.id)
        }

        promise.resolve(values)
    }

    @ReactMethod
    fun openAdInspector(promise: Promise) {
        if (!MobileAds.isInitialized) {
            promise.reject(ERROR_AD_INSPECTOR, "Google Mobile Ads is not initialized")
            return
        }

        MobileAds.openAdInspector { error ->
            if (error != null) {
                promise.reject(ERROR_AD_INSPECTOR, error.message)
            } else {
                promise.resolve(null)
            }
        }
    }


    companion object {
        private const val ERROR_AD_INSPECTOR = "AD_INSPECTOR"
    }
}
