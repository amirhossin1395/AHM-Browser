package com.ahm.browser

import android.app.Activity
import android.app.DownloadManager
import android.content.Context
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.SslErrorHandler
import android.net.http.SslError
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import java.io.ByteArrayInputStream
import java.net.URLDecoder

class BrowserActivity : Activity() {
    private val tabs = mutableListOf<WebView>()
    private val tabButtons = mutableListOf<Button>()
    private lateinit var address: EditText
    private lateinit var security: TextView
    private lateinit var webContainer: LinearLayout
    private lateinit var tabsBar: LinearLayout
    private var activeIndex = -1

    private val activeBrowser: WebView?
        get() = tabs.getOrNull(activeIndex)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(8, 13, 24)
        window.navigationBarColor = Color.rgb(8, 13, 24)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.rgb(8, 13, 24))
            setPadding(dp(6), dp(6), dp(6), dp(6))
        }
        val toolbar = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }
        fun button(label: String, action: () -> Unit) = Button(this).apply {
            text = label
            isAllCaps = false
            setTextColor(Color.WHITE)
            setOnClickListener { action() }
        }

        toolbar.addView(button("‹") { activeBrowser?.let { if (it.canGoBack()) it.goBack() } }, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(button("›") { activeBrowser?.let { if (it.canGoForward()) it.goForward() } }, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(button("↻") { activeBrowser?.reload() }, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(button("⌂") { activeBrowser?.loadUrl(HOME_URL) }, LinearLayout.LayoutParams(dp(40), dp(48)))
        address = EditText(this).apply {
            setSingleLine(true)
            hint = "جست‌وجو یا نشانی وب"
            setTextColor(Color.WHITE)
            setHintTextColor(0xFF9EB2CE.toInt())
            setBackgroundColor(0xFF13243D.toInt())
            imeOptions = EditorInfo.IME_ACTION_GO
            setPadding(dp(10), 0, dp(10), 0)
            setOnEditorActionListener { _, _, _ -> navigateFromAddress(); true }
        }
        toolbar.addView(address, LinearLayout.LayoutParams(0, dp(48), 1f))
        toolbar.addView(button("برو") { navigateFromAddress() }, LinearLayout.LayoutParams(dp(54), dp(48)))
        toolbar.addView(button("خصوصی") {
            startActivity(android.content.Intent(this, PrivateBrowserActivity::class.java))
        }, LinearLayout.LayoutParams(dp(76), dp(48)))
        root.addView(toolbar)

        tabsBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        tabsBar.addView(button("+") { addTab(HOME_URL) }, LinearLayout.LayoutParams(dp(48), dp(42)))
        root.addView(tabsBar)

        security = TextView(this).apply {
            text = "AHM Browser • آماده"
            textSize = 11f
            setTextColor(0xFF9EB2CE.toInt())
            setPadding(dp(8), dp(5), dp(8), dp(5))
        }
        root.addView(security)

        webContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(webContainer, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(root)
        addTab(HOME_URL)
    }

    private fun addTab(url: String) {
        if (tabs.size >= MAX_TABS) {
            Toast.makeText(this, "حداکثر $MAX_TABS زبانه باز می‌توانی داشته باشی.", Toast.LENGTH_SHORT).show()
            return
        }
        val web = WebView(this)
        configureWebView(web)
        web.visibility = View.GONE
        webContainer.addView(web, LinearLayout.LayoutParams(-1, -1))
        tabs.add(web)

        val index = tabs.lastIndex
        val tab = Button(this).apply {
            text = "زبانه ${index + 1}"
            isAllCaps = false
            setTextColor(Color.WHITE)
            setOnClickListener { switchTab(index) }
            setOnLongClickListener {
                closeTab(index)
                true
            }
        }
        tabButtons.add(tab)
        tabsBar.addView(tab, LinearLayout.LayoutParams(0, dp(42), 1f))
        switchTab(index)
        web.loadUrl(url)
    }

    private fun switchTab(index: Int) {
        if (index !in tabs.indices) return
        activeIndex = index
        tabs.forEachIndexed { i, web -> web.visibility = if (i == index) View.VISIBLE else View.GONE }
        tabButtons.forEachIndexed { i, button ->
            button.alpha = if (i == index) 1f else 0.58f
            if (i == index) button.text = "● ${i + 1}" else button.text = "زبانه ${i + 1}"
        }
        address.setText(tabs[index].url.orEmpty())
        security.text = "زبانه ${index + 1} از ${tabs.size}"
    }

    private fun closeTab(index: Int) {
        if (index !in tabs.indices) return
        val web = tabs.removeAt(index)
        tabButtons.removeAt(index)
        tabsBar.removeViewAt(index + 1) // index 0 is the new-tab button
        web.stopLoading()
        web.loadUrl("about:blank")
        webContainer.removeView(web)
        web.destroy()
        if (tabs.isEmpty()) {
            addTab(HOME_URL)
            return
        }
        switchTab((index - 1).coerceAtLeast(0).coerceAtMost(tabs.lastIndex))
        rebuildTabButtons()
    }

    private fun rebuildTabButtons() {
        for (i in tabs.indices) {
            val button = tabButtons[i]
            button.setOnClickListener { switchTab(i) }
            button.setOnLongClickListener { closeTab(i); true }
            button.text = if (i == activeIndex) "● ${i + 1}" else "زبانه ${i + 1}"
        }
    }

    private fun configureWebView(web: WebView) {
        val settings: WebSettings = web.settings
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
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false)

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (TrackerBlocker.shouldBlock(request.url)) {
                    return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                !isAllowedHttps(request.url.toString())

            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean = !isAllowedHttps(url)

            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                if (view === activeBrowser) {
                    address.setText(url)
                    security.text = if (url.startsWith("https://", true))
                        "HTTPS • گواهی توسط Android WebView بررسی می‌شود"
                    else "اتصال ناامن"
                }
            }

            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
                handler.cancel()
                if (view === activeBrowser) {
                    security.text = "خطای گواهی SSL • اتصال مسدود شد"
                    Toast.makeText(this@BrowserActivity, "گواهی SSL معتبر نیست؛ اتصال مسدود شد.", Toast.LENGTH_LONG).show()
                }
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) { request.deny() }
            override fun onReceivedTitle(view: WebView, title: String?) {
                val index = tabs.indexOf(view)
                if (index >= 0 && title != null) {
                    tabButtons[index].text = (if (index == activeIndex) "● " else "") + title.take(14)
                }
            }
        }
        web.setDownloadListener { downloadUrl, userAgent, contentDisposition, mimeType, _ ->
            startDownload(downloadUrl, userAgent, contentDisposition, mimeType)
        }
    }

    private fun startDownload(rawUrl: String, userAgent: String, contentDisposition: String?, mimeType: String?) {
        try {
            val uri = Uri.parse(rawUrl)
            if (!isAllowedHttps(rawUrl)) {
                Toast.makeText(this, "فقط دانلود از HTTPS مجاز است.", Toast.LENGTH_LONG).show()
                return
            }
            val filename = android.webkit.URLUtil.guessFileName(rawUrl, contentDisposition, mimeType)
                .replace(Regex("[^a-zA-Z0-9._ -]"), "_").take(120).ifBlank { "download" }
            val request = DownloadManager.Request(uri)
                .setTitle(filename)
                .setDescription("دانلود توسط AHM Browser")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setAllowedOverMetered(true)
                .setAllowedOverRoaming(false)
                .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, filename)
                .addRequestHeader("User-Agent", userAgent)
            CookieManager.getInstance().getCookie(rawUrl)?.let { request.addRequestHeader("Cookie", it) }
            val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            manager.enqueue(request)
            Toast.makeText(this, "دانلود آغاز شد: $filename", Toast.LENGTH_LONG).show()
        } catch (error: Exception) {
            Toast.makeText(this, "شروع دانلود ناموفق بود: ${error.message}", Toast.LENGTH_LONG).show()
        }
    }

    private fun isAllowedHttps(raw: String): Boolean = try {
        val uri = Uri.parse(raw)
        uri.scheme.equals("https", ignoreCase = true) && uri.userInfo == null && !uri.host.isNullOrBlank()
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
            Toast.makeText(this, "فقط نشانی‌های HTTPS مجاز هستند.", Toast.LENGTH_SHORT).show()
            return
        }
        activeBrowser?.loadUrl(target)
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    @Deprecated("Deprecated in Android API; retained for broad device compatibility")
    override fun onBackPressed() {
        val web = activeBrowser
        if (web != null && web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        tabs.toList().forEach { web ->
            web.stopLoading()
            web.loadUrl("about:blank")
            web.clearHistory()
            web.removeAllViews()
            web.destroy()
        }
        tabs.clear()
        super.onDestroy()
    }

    companion object {
        private const val HOME_URL = "https://www.google.com"
        private const val MAX_TABS = 12
        private val DOMAIN_PATTERN = Regex("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")
    }
}
