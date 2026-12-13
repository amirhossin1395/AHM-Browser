// Copyright © 2026 AHM
package com.ahm.browser

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class BrowserUrlPolicyTest {
    @Test fun upgradesHttpToHttps() {
        assertEquals(
            "https://example.com/path?q=one",
            BrowserUrlPolicy.normalizeInput("http://example.com/path?q=one")
        )
    }

    @Test fun preservesValidHttpsAddress() {
        assertEquals(
            "https://example.com/a",
            BrowserUrlPolicy.normalizeInput("  https://example.com/a  ")
        )
    }

    @Test fun encodesSearchText() {
        assertEquals(
            "https://www.google.com/search?q=hello%20world",
            BrowserUrlPolicy.normalizeInput("hello world")
        )
    }

    @Test fun rejectsCredentialsInAuthority() {
        assertFalse(BrowserUrlPolicy.isAllowedHttps("https://user:pass@example.com/"))
        assertFalse(BrowserUrlPolicy.isAllowedHttps("https://example.com@attacker.test/"))
    }

    @Test fun rejectsNonHttpsAndMalformedUrls() {
        assertFalse(BrowserUrlPolicy.isAllowedHttps("http://example.com"))
        assertFalse(BrowserUrlPolicy.isAllowedHttps("file:///etc/passwd"))
        assertFalse(BrowserUrlPolicy.isAllowedHttps("https:///missing-host"))
        assertFalse(BrowserUrlPolicy.isAllowedHttps("https://example.com:0/"))
    }

    @Test fun rejectsEmptyControlAndOversizedInput() {
        assertNull(BrowserUrlPolicy.normalizeInput(""))
        assertNull(BrowserUrlPolicy.normalizeInput("example.com\nmalicious"))
        assertNull(BrowserUrlPolicy.normalizeInput("x".repeat(2049)))
    }

    @Test fun acceptsInternationalSearchTextAsEncodedQuery() {
        val result = BrowserUrlPolicy.normalizeInput("آزمایش مرورگر")
        assertTrue(result!!.startsWith("https://www.google.com/search?q="))
        assertTrue(BrowserUrlPolicy.isAllowedHttps(result))
    }
}
