// © 2026 AHM Browser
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
import android.webkit.SafeBrowsingResponse
import android.webkit.SslErrorHandler
import android.net.http.SslError
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast

/**
 * Runs in a dedicated Android process with its own WebView data-directory suffix.
 * Android 9+ is required for genuine storage separation from the normal browser.
 */
class PrivateBrowserActivity : Activity() {
    private var privateWebView: WebView? = null
    private lateinit var address: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            Toast.makeText(this, "حالت خصوصی ایزوله به Android 9 یا بالاتر نیاز دارد.", Toast.LENGTH_LONG).show()
            finish()
            return
        }

        // Must be the first WebView-related API in this process; guard Activity recreation.
        if (!privateDataDirectoryConfigured) {
            WebView.setDataDirectorySuffix("ahm_private")
            privateDataDirectoryConfigured = true
        }
        window.statusBarColor = Color.rgb(8, 13, 24)
        window.navigationBarColor = Color.rgb(8, 13, 24)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.rgb(8, 13, 24))
            setPadding(8, 8, 8, 8)
        }
        val header = TextView(this).apply {
            text = "حالت خصوصی AHM • داده‌ها از پروفایل عادی جدا هستند"
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            setPadding(8, 10, 8, 10)
        }
        root.addView(header, LinearLayout.LayoutParams(-1, -2))

        val bar = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }
        address = EditText(this).apply {
            setSingleLine(true)
            hint = "نشانی HTTPS یا جست‌وجو"
            setTextColor(Color.WHITE)
            setHintTextColor(0xFF9EB2CE.toInt())
            setBackgroundColor(0xFF13243D.toInt())
            imeOptions = EditorInfo.IME_ACTION_GO
            setOnEditorActionListener { _, _, _ -> navigate(); true }
        }
        val go = Button(this).apply { text = "برو"; setOnClickListener { navigate() } }
        val back = Button(this).apply { text = "بازگشت"; setOnClickListener { if (privateWebView?.canGoBack() == true) privateWebView?.goBack() } }
        val close = Button(this).apply { text = "بستن"; setOnClickListener { finish() } }
        bar.addView(address, LinearLayout.LayoutParams(0, 52, 1f))
        bar.addView(go, LinearLayout.LayoutParams(-2, 52))
        bar.addView(back, LinearLayout.LayoutParams(-2, 52))
        bar.addView(close, LinearLayout.LayoutParams(-2, 52))
        root.addView(bar)

        val web = WebView(this)
        privateWebView = web
        configurePrivateWebView(web)
        root.addView(web, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(root)

        // Clear any leftovers from an OS-killed previous private process before browsing.
        clearPrivateData {
            if (!isFinishing && !isDestroyed) web.loadUrl(HOME_URL)
        }
    }

    private fun configurePrivateWebView(web: WebView) {
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            allowFileAccessFromFileURLs = false
            allowUniversalAccessFromFileURLs = false
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
            setGeolocationEnabled(false)
            mediaPlaybackRequiresUserGesture = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) safeBrowsingEnabled = true
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false)
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (TrackerBlocker.shouldBlock(request.url)) return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                !isAllowedHttps(request.url.toString())

            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean = !isAllowedHttps(url)

            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
                handler.cancel()
                Toast.makeText(this@PrivateBrowserActivity, "خطای گواهی SSL؛ اتصال مسدود شد.", Toast.LENGTH_LONG).show()
            }

            @androidx.annotation.RequiresApi(Build.VERSION_CODES.O_MR1)
            @androidx.annotation.RequiresApi(Build.VERSION_CODES.O_MR1)
            override fun onSafeBrowsingHit(view: WebView, request: WebResourceRequest, threatType: Int, callback: SafeBrowsingResponse) {
                callback.backToSafety(true)
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) { request.deny() }
        }
    }

    private fun navigate() {
        val raw = address.text.toString().trim()
        if (raw.isEmpty()) return
        val target = when {
            raw.startsWith("https://", true) -> raw
            raw.startsWith("http://", true) -> "https://" + raw.substringAfter("://")
            DOMAIN_PATTERN.matches(raw) -> "https://" + raw
            else -> "https://www.google.com/search?q=" + Uri.encode(raw)
        }
        if (!isAllowedHttps(target)) {
            Toast.makeText(this, "فقط HTTPS مجاز است.", Toast.LENGTH_SHORT).show()
            return
        }
        privateWebView?.loadUrl(target)
    }

    private fun isAllowedHttps(raw: String): Boolean = try {
        val uri = Uri.parse(raw)
        uri.scheme.equals("https", true) && !uri.host.isNullOrBlank() && uri.userInfo == null
    } catch (_: Exception) { false }

    private fun clearPrivateData(clearView: Boolean = true, after: () -> Unit = {}) {
        val cookies = CookieManager.getInstance()
        cookies.removeAllCookies {
            WebStorage.getInstance().deleteAllData()
            if (clearView) privateWebView?.apply {
                stopLoading()
                clearCache(true)
                clearHistory()
                clearFormData()
            }
            after()
        }
        cookies.flush()
    }

    override fun onBackPressed() {
        if (privateWebView?.canGoBack() == true) privateWebView?.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        clearPrivateData(clearView = false)
        privateWebView?.apply {
            stopLoading()
            loadUrl("about:blank")
            removeAllViews()
            destroy()
        }
        privateWebView = null
        super.onDestroy()
    }

    companion object {
        private var privateDataDirectoryConfigured = false
        private const val HOME_URL = "https://www.google.com"
        private val DOMAIN_PATTERN = Regex("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")
    }
}
