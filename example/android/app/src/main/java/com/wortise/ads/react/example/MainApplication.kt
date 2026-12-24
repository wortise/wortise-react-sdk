package com.wortise.ads.react.example

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.wortise.ads.react.WortiseNativeAds

class MainApplication : Application(), ReactApplication {

    override val reactHost: ReactHost by lazy {
        getDefaultReactHost(
            context     = applicationContext,
            packageList = PackageList(this).packages.apply { add(SamplePackage()) }
        )
    }


    override fun onCreate() {
        super.onCreate()

        loadReactNative(this)

        WortiseNativeAds.registerFactory(NATIVE_FACTORY_ID, SampleNativeAdViewFactory(this))
    }


    companion object {
        private const val NATIVE_FACTORY_ID = "sample-native"
    }
}
