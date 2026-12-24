package com.wortise.ads.react.example

import android.content.Intent
import android.content.Intent.FLAG_ACTIVITY_CLEAR_TASK
import android.content.Intent.FLAG_ACTIVITY_NEW_TASK
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.UiDevice
import androidx.test.uiautomator.UiObject2
import androidx.test.uiautomator.Until
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class SmokeTest {

    private val device = UiDevice.getInstance(InstrumentationRegistry.getInstrumentation())


    @Before
    fun launch() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext

        val intent = Intent(context, MainActivity::class.java)
            .addFlags(FLAG_ACTIVITY_CLEAR_TASK or FLAG_ACTIVITY_NEW_TASK)
            .putExtra("testMode", true)

        device.wakeUp()
        device.pressHome()

        context.startActivity(intent)

        find("load")
    }


    @Test
    fun launchesOnBannerScreen() {
        assertEquals("test-banner", find("adUnitId").text)
        assertEquals("Idle", find("status").text)
    }

    @Test
    fun loadsBanner() {
        loadUntilLoaded("Banner")
    }

    @Test
    fun loadsCollapsibleBanner() {
        loadUntilLoaded("Banner", "loadCollapsible")
    }

    @Test
    fun loadsInterstitial() {
        loadUntilLoaded("Interstitial")

        assertCanShow()
    }

    @Test
    fun loadsNative() {
        loadUntilLoaded("Native")

        assertTrue(device.wait(Until.hasObject(By.res(PACKAGE, "ad_headline")), UI_TIMEOUT))
    }

    @Test
    fun loadsRewarded() {
        loadUntilLoaded("Rewarded")

        assertCanShow()
    }


    private fun assertCanShow() {
        assertTrue(device.wait(Until.hasObject(By.res("show").enabled(true)), UI_TIMEOUT))
    }

    private fun assertScreen(tab: String) {
        val title = By.text("Load ${tab.lowercase()}")

        assertTrue(
            "$tab screen not found",
            device.wait(Until.hasObject(By.res("load").hasDescendant(title)), UI_TIMEOUT)
        )
    }

    private fun find(testId: String): UiObject2 =
        checkNotNull(device.wait(Until.findObject(By.res(testId)), UI_TIMEOUT)) { "$testId not found" }

    private fun loadUntilLoaded(tab: String, button: String = "load") {
        find("tab-$tab").click()

        // Every screen has a "load" button, so wait until the previous screen is gone
        assertScreen(tab)

        repeat(MAX_ATTEMPTS) {
            find(button).click()

            if (device.wait(Until.hasObject(By.res("status").text("Loaded")), LOAD_TIMEOUT)) return
        }

        fail("Status: ${find("status").text}")
    }


    companion object {
        private const val LOAD_TIMEOUT = 30_000L

        private const val MAX_ATTEMPTS = 2

        private const val PACKAGE = "com.wortise.ads.react.example"

        private const val UI_TIMEOUT = 20_000L
    }
}
