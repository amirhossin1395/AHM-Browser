package com.ahm.browser

import android.app.Activity
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.SslErrorHandler
import android.net.http.SslError
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream

class BrowserActivity : Activity() {
    private lateinit var browser: WebView
    private lateinit var address: EditText
    private lateinit var security: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(8, 13, 24)
        window.navigationBarColor = Color.rgb(8, 13, 24)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.rgb(8, 13, 24))
            setPadding(dp(6), dp(6), dp(6), dp(6))
        }
        val toolbar = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL
            orientation = LinearLayout.HORIZONTAL
        }
        fun button(label: String, action: () -> Unit) = Button(this).apply {
            text = label
            isAllCaps = false
            setTextColor(Color.WHITE)
            setOnClickListener { action() }
        }

        val back = button("‹") { if (browser.canGoBack()) browser.goBack() }
        val forward = button("›") { if (browser.canGoForward()) browser.goForward() }
        val reload = button("↻") { browser.reload() }
        val home = button("⌂") { browser.loadUrl(HOME_URL) }
        address = EditText(this).apply {
            setSingleLine(true)
            hint = "Search Google or enter address"
            setTextColor(Color.WHITE)
            setHintTextColor(0xFF9EB2CE.toInt())
            setBackgroundColor(0xFF13243D.toInt())
            imeOptions = EditorInfo.IME_ACTION_GO
            setPadding(dp(10), 0, dp(10), 0)
            setOnEditorActionListener { _, _, _ -> navigateFromAddress(); true }
        }
        val go = button("Go") { navigateFromAddress() }

        toolbar.addView(back, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(forward, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(reload, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(home, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(address, LinearLayout.LayoutParams(0, dp(48), 1f))
        toolbar.addView(go, LinearLayout.LayoutParams(dp(56), dp(48)))
        root.addView(toolbar)

        security = TextView(this).apply {
            text = "AHM Browser 1.0.0"
            textSize = 11f
            setTextColor(0xFF9EB2CE.toInt())
            setPadding(dp(8), dp(5), dp(8), dp(5))
        }
        root.addView(security)

        browser = WebView(this)
        configureWebView()
        root.addView(browser, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f
        ))
        setContentView(root)
        browser.loadUrl(HOME_URL)
    }

    private fun configureWebView() {
        val settings: WebSettings = browser.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.allowFileAccessFromFileURLs = false
        settings.allowUniversalAccessFromFileURLs = false
        settings.javaScriptCanOpenWindowsAutomatically = false
        settings.setSupportMultipleWindows(false)
        settings.setGeolocationEnabled(false)
        settings.mediaPlaybackRequiresUserGesture = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) settings.safeBrowsingEnabled = true
        CookieManager.getInstance().setAcceptThirdPartyCookies(browser, false)

        browser.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (TrackerBlocker.shouldBlock(request.url)) {
                    return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                !isAllowedHttps(request.url.toString())

            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean =
                !isAllowedHttps(url)

            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                address.setText(url)
                security.text = if (url.startsWith("https://", true))
                    "HTTPS • certificate checked by Android System WebView"
                else "Unsecured connection"
            }

            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
                handler.cancel()
                security.text = "SSL certificate error • connection blocked"
                Toast.makeText(this@BrowserActivity, "SSL certificate is invalid; connection blocked.", Toast.LENGTH_LONG).show()
            }
        }
        browser.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) { request.deny() }
        }
    }

    private fun isAllowedHttps(raw: String): Boolean = try {
        val uri = Uri.parse(raw)
        uri.scheme.equals("https", ignoreCase = true) && uri.userInfo == null
    } catch (_: Exception) { false }

    private fun navigateFromAddress() {
        val value = address.text.toString().trim()
        if (value.isEmpty()) return
        val target = when {
            value.startsWith("https://", true) -> value
            value.startsWith("http://", true) -> "https://" + value.substringAfter("://")
            DOMAIN_PATTERN.matches(value) -> "https://$value"
            else -> "https://www.google.com/search?q=" + Uri.encode(value)
        }
        if (!isAllowedHttps(target)) {
            Toast.makeText(this, "Only HTTPS addresses are allowed.", Toast.LENGTH_SHORT).show()
            return
        }
        browser.loadUrl(target)
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    @Deprecated("Deprecated in Android API; retained for broad device compatibility")
    override fun onBackPressed() {
        if (::browser.isInitialized && browser.canGoBack()) browser.goBack()
        else super.onBackPressed()
    }

    override fun onDestroy() {
        if (::browser.isInitialized) {
            browser.stopLoading()
            browser.loadUrl("about:blank")
            browser.clearHistory()
            browser.removeAllViews()
            browser.destroy()
        }
        super.onDestroy()
    }

    companion object {
        private const val HOME_URL = "https://www.google.com"
        private val DOMAIN_PATTERN = Regex("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")
    }
}
