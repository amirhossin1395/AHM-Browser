// © 2026 AHM Browser
package com.ahm.browser

import android.net.Uri

/**
 * Lightweight built-in host denylist for known advertising/analytics endpoints.
 * This is a basic tracker blocker, not a full EasyList/EasyPrivacy replacement.
 */
object TrackerBlocker {
    private val blockedHosts = setOf(
        "google-analytics.com", "googletagmanager.com", "doubleclick.net",
        "adservice.google.com", "connect.facebook.net", "analytics.tiktok.com",
        "analytics.twitter.com", "bat.bing.com", "clarity.ms", "hotjar.com",
        "static.hotjar.com", "segment.io", "api.segment.io", "mixpanel.com",
        "amplitude.com", "scorecardresearch.com", "quantserve.com",
        "newrelic.com", "nr-data.net", "branch.io", "appsflyer.com",
        "adjust.com", "criteo.com", "taboola.com", "outbrain.com"
    )

    fun shouldBlock(uri: Uri): Boolean {
        val host = uri.host?.lowercase() ?: return false
        return blockedHosts.any { host == it || host.endsWith(".$it") }
    }
}
