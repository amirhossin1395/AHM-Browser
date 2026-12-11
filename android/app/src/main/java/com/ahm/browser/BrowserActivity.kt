package com.ahm.browser

import android.app.Activity
import android.app.AlertDialog
import android.graphics.Color
import android.net.Uri
import android.content.Intent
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
import android.widget.ArrayAdapter
import android.widget.Spinner
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.webkit.ProxyConfig
import androidx.webkit.ProxyController
import androidx.webkit.WebViewFeature
import java.util.concurrent.Executor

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
        val proxy = button("Proxy") { showProxySettings() }

        toolbar.addView(back, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(forward, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(reload, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(home, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(address, LinearLayout.LayoutParams(0, dp(48), 1f))
        toolbar.addView(go, LinearLayout.LayoutParams(dp(56), dp(48)))
        toolbar.addView(proxy, LinearLayout.LayoutParams(dp(76), dp(48)))
        root.addView(toolbar)
        val repository = button("مخزن رسمی AHM") {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(REPOSITORY_URL)))
        }
        root.addView(repository, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))

        security = TextView(this).apply {
            text = "AHM Browser 1.00 ULTRA  •  © 2026 AHM Browser"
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
        applySavedProxy { browser.loadUrl(HOME_URL) }
    }


    private fun mainExecutor(): Executor = Executor { command -> runOnUiThread(command) }

    private fun applySavedProxy(onDone: () -> Unit) {
        val prefs = getSharedPreferences("ahm_proxy", MODE_PRIVATE)
        val mode = prefs.getString("mode", "system") ?: "system"
        if (mode == "system") { onDone(); return }
        applyProxy(mode, prefs.getString("type", "http") ?: "http",
            prefs.getString("host", "") ?: "", prefs.getInt("port", 8080),
            prefs.getString("bypass", "") ?: "", onDone)
    }

    private fun applyProxy(mode: String, type: String, host: String, port: Int, bypass: String, onDone: () -> Unit) {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) {
            Toast.makeText(this, "این نسخهٔ WebView دستگاه از پروکسی اختصاصی پشتیبانی نمی‌کند.", Toast.LENGTH_LONG).show()
            onDone()
            return
        }
        try {
            val controller = ProxyController.getInstance()
            if (mode == "system") {
                controller.clearProxyOverride(mainExecutor(), Runnable { onDone() })
                return
            }
            val builder = ProxyConfig.Builder()
            if (mode == "direct") builder.addDirect()
            else {
                builder.addProxyRule("$type://$host:$port")
                bypass.split(',', ';').map { it.trim() }.filter { it.isNotEmpty() }.forEach { builder.addBypassRule(it) }
            }
            controller.setProxyOverride(builder.build(), mainExecutor(), Runnable { onDone() })
        } catch (error: Exception) {
            Toast.makeText(this, "اعمال پروکسی ناموفق بود: ${error.message}", Toast.LENGTH_LONG).show()
            onDone()
        }
    }

    private fun showProxySettings() {
        val prefs = getSharedPreferences("ahm_proxy", MODE_PRIVATE)
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(8), dp(20), dp(4))
        }
        fun field(hintText: String, value: String = "") = EditText(this).apply {
            hint = hintText
            setSingleLine(true)
            setText(value)
        }
        fun spinner(items: List<String>, selected: Int) = Spinner(this).apply {
            adapter = ArrayAdapter(this@BrowserActivity, android.R.layout.simple_spinner_dropdown_item, items)
            setSelection(selected)
        }
        val modeValues = listOf("system", "direct", "custom")
        val modeSpinner = spinner(listOf("System proxy", "Direct connection", "Custom proxy"),
            modeValues.indexOf(prefs.getString("mode", "system")).coerceAtLeast(0))
        val typeValues = listOf("http", "https", "socks4", "socks5")
        val typeSpinner = spinner(listOf("HTTP", "HTTPS", "SOCKS4", "SOCKS5"),
            typeValues.indexOf(prefs.getString("type", "http")).coerceAtLeast(0))
        val hostField = field("Proxy host or IP", prefs.getString("host", "") ?: "")
        val portField = field("Port", prefs.getInt("port", 8080).toString()).apply { inputType = android.text.InputType.TYPE_CLASS_NUMBER }
        val bypassField = field("Bypass list: localhost, *.example.com", prefs.getString("bypass", "") ?: "")
        content.addView(TextView(this).apply { text = "Connection mode"; setTextColor(Color.WHITE) })
        content.addView(modeSpinner)
        content.addView(TextView(this).apply { text = "Proxy protocol"; setTextColor(Color.WHITE) })
        content.addView(typeSpinner)
        content.addView(hostField)
        content.addView(portField)
        content.addView(bypassField)
        AlertDialog.Builder(this)
            .setTitle("AHM custom proxy")
            .setView(content)
            .setNegativeButton("Cancel", null)
            .setNeutralButton("Test / check", null)
            .setPositiveButton("Save and apply", null)
            .create().also { dialog ->
                dialog.setOnShowListener {
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                        val mode = modeValues[modeSpinner.selectedItemPosition]
                        val type = typeValues[typeSpinner.selectedItemPosition]
                        val host = hostField.text.toString().trim()
                        val port = portField.text.toString().toIntOrNull()
                        val bypass = bypassField.text.toString().trim()
                        if (mode == "custom" && (host.isBlank() || host.length > 253 ||
                                host.any { it.isWhitespace() || it in "/@?#;" } || port == null || port !in 1..65535)) {
                            Toast.makeText(this, "Proxy host or port is invalid.", Toast.LENGTH_LONG).show()
                            return@setOnClickListener
                        }
                        prefs.edit().putString("mode", mode).putString("type", type)
                            .putString("host", host).putInt("port", port ?: 8080)
                            .putString("bypass", bypass).apply()
                        applyProxy(mode, type, host, port ?: 8080, bypass) {
                            Toast.makeText(this, "Proxy settings applied.", Toast.LENGTH_SHORT).show()
                            dialog.dismiss()
                            if (::browser.isInitialized) browser.reload()
                        }
                    }
                    dialog.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener {
                        Toast.makeText(this, "Proxy settings will be checked when a page loads; Android WebView does not expose a reliable proxy ping.", Toast.LENGTH_LONG).show()
                    }
                }
                dialog.show()
            }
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
        private const val REPOSITORY_URL = "https://github.com/amirhossin1395/AHM-Browser"
        private val DOMAIN_PATTERN = Regex("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")
    }
}
