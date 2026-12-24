package com.wortise.ads.react.example

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        object : DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled) {

            override fun getLaunchOptions() = Bundle().apply {
                putBoolean(EXTRA_TEST_MODE, intent.getBooleanExtra(EXTRA_TEST_MODE, false))
            }
        }

    override fun getMainComponentName() = "WortiseExample"


    companion object {
        private const val EXTRA_TEST_MODE = "testMode"
    }
}
