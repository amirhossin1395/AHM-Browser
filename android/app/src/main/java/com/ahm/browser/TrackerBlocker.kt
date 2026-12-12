// © 2026 AHM Browser
package com.ahm.browser

import android.net.Uri

/**
 * Built-in conservative tracker host filter.
 * Matches exact domains and their subdomains, never URL substrings.
 */
object TrackerBlocker {
    private val blockedHosts = setOf(
        "doubleclick.net",
        "googlesyndication.com",
        "google-analytics.com",
        "googletagmanager.com",
        "adservice.google.com",
        "connect.facebook.net",
        "facebook.com/tr",
        "pixel.facebook.com",
        "scorecardresearch.com",
        "quantserve.com",
        "hotjar.com",
        "clarity.ms",
        "segment.io",
        "segment.com",
        "mixpanel.com",
        "amplitude.com",
        " Branch.io".trim(),
        "taboola.com",
        "outbrain.com",
        "criteo.com",
        "adsrvr.org",
        "adnxs.com"
    )

    fun shouldBlock(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme != "http" && scheme != "https") return false
        val host = uri.host?.lowercase()?.trimEnd('.') ?: return false
        if (host.isBlank()) return false
        return blockedHosts.any { rule ->
            // Host rules only; slash-containing entries are ignored safely.
            !rule.contains('/') && (host == rule || host.endsWith(".$rule"))
        }
    }
}
