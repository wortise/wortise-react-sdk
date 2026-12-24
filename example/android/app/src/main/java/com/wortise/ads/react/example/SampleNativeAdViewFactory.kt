package com.wortise.ads.react.example

import android.content.Context
import android.content.res.Configuration
import android.view.ContextThemeWrapper
import com.wortise.ads.natives.NativeAdView
import com.wortise.ads.natives.NativeAdViewBinder
import com.wortise.ads.react.WortiseNativeAdViewFactory

class SampleNativeAdViewFactory(private val context: Context) : WortiseNativeAdViewFactory {

    private val binder = NativeAdViewBinder.Builder(R.layout.native_ad)
        .setAdvertiserTextViewId(R.id.ad_advertiser)
        .setBodyTextViewId      (R.id.ad_body)
        .setCallToActionButtonId(R.id.ad_call_to_action)
        .setHeadlineTextViewId  (R.id.ad_headline)
        .setIconImageViewId     (R.id.ad_app_icon)
        .setMediaContentViewId  (R.id.ad_media)
        .setPriceTextViewId     (R.id.ad_price)
        .setRatingContentViewId (R.id.ad_rating)
        .setStoreTextViewId     (R.id.ad_store)
        .build()


    override fun createNativeAdView(): NativeAdView {
        val configuration = Configuration().apply { uiMode = context.resources.configuration.uiMode }

        val themedContext = ContextThemeWrapper(context.createConfigurationContext(configuration), R.style.AppTheme)

        return NativeAdView(themedContext, binder)
    }
}
