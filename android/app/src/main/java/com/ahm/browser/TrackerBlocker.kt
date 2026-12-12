// © 2026 AHM Browser
package com.ahm.browser

import android.net.Uri

/**
 * Small built-in tracker host denylist for Android WebView.
 * This is a basic filter, not a replacement for a full EasyList/uBlock engine.
 */
internal object TrackerBlocker {
    private val blockedHosts = setOf(
        "doubleclick.net",
        "googlesyndication.com",
        "googleadservices.com",
        "googletagmanager.com",
        "google-analytics.com",
        "adservice.google.com",
        "connect.facebook.net",
        "facebook.com/tr",
        "scorecardresearch.com",
        "quantserve.com",
        " hotjar.com".trim(),
        "clarity.ms",
        "ads-twitter.com",
        "analytics.twitter.com",
        "amazon-adsystem.com"
    )

    fun shouldBlock(uri: Uri): Boolean {
        val host = uri.host?.lowercase() ?: return false
        return blockedHosts.any { host == it || host.endsWith(".$it") }
    }
}
