// Copyright © 2026 AHM
package com.ahm.browser

import java.net.URI
import java.net.URLEncoder

/**
 * Shared navigation policy for regular and private Android browsing.
 * Only HTTPS destinations are allowed. Plain HTTP input is upgraded before
 * navigation, and non-URL input is encoded as a search query.
 */
internal object BrowserUrlPolicy {
    private const val MAX_INPUT_LENGTH = 2048
    private const val SEARCH_PREFIX = "https://www.google.com/search?q="

    fun normalizeInput(input: String): String? {
        val value = input.trim()
        if (value.isEmpty() || value.length > MAX_INPUT_LENGTH || value.any { it.isISOControl() }) {
            return null
        }

        val candidate = when {
            value.startsWith("https://", ignoreCase = true) -> value
            value.startsWith("http://", ignoreCase = true) -> "https://" + value.substringAfter("://")
            looksLikeHost(value) -> "https://$value"
            else -> SEARCH_PREFIX + URLEncoder.encode(value, "UTF-8").replace("+", "%20")
        }
        return candidate.takeIf(::isAllowedHttps)
    }

    fun isAllowedHttps(raw: String): Boolean {
        if (raw.isBlank() || raw.length > MAX_INPUT_LENGTH || raw.any { it.isISOControl() }) return false
        return try {
            val uri = URI(raw)
            uri.scheme.equals("https", ignoreCase = true) &&
                !uri.host.isNullOrBlank() &&
                uri.rawUserInfo == null &&
                uri.port != 0 &&
                uri.port <= 65535
        } catch (_: Exception) {
            false
        }
    }

    private fun looksLikeHost(value: String): Boolean {
        if (value.any(Char::isWhitespace) || value.contains("://")) return false
        return try {
            val uri = URI("https://$value")
            val host = uri.host ?: return false
            (host.contains('.') || host.equals("localhost", ignoreCase = true)) &&
                uri.rawUserInfo == null && uri.port <= 65535 && uri.port != 0
        } catch (_: Exception) {
            false
        }
    }
}
