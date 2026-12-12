// Copyright © 2026 AHM
package com.ahm.browser

import org.json.JSONObject
import android.app.Activity
import android.app.AlertDialog
import android.app.PictureInPictureParams
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Rational
import android.view.Gravity
import android.view.inputmethod.EditorInfo
import android.text.InputType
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
import android.widget.ScrollView
import android.widget.Toast
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream

class BrowserActivity : Activity() {
    private lateinit var browser: WebView
    private lateinit var address: EditText
    private lateinit var security: TextView
    private lateinit var dataStore: BrowserDataStore
    private var awaitingGitHubCallback = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        dataStore = BrowserDataStore(this)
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

        val tools = LinearLayout(this).apply {
            gravity = Gravity.CENTER
            orientation = LinearLayout.HORIZONTAL
        }
        tools.addView(button("خواندن") { openReaderMode() }, LinearLayout.LayoutParams(0, dp(42), 1f))
        tools.addView(button("ترجمه") { translateCurrentPage() }, LinearLayout.LayoutParams(0, dp(42), 1f))
        tools.addView(button("تصویر در تصویر") { enterVideoPip() }, LinearLayout.LayoutParams(0, dp(42), 1f))
        tools.addView(button("ناشناس") { startActivity(android.content.Intent(this, PrivateBrowserActivity::class.java)) }, LinearLayout.LayoutParams(0, dp(42), 1f))
        tools.addView(button("حساب AHM · همگام‌سازی") { showAccountDialog() }, LinearLayout.LayoutParams(0, dp(42), 1f))
        root.addView(tools)

        val dataTools = LinearLayout(this).apply {
            gravity = Gravity.CENTER
            orientation = LinearLayout.HORIZONTAL
        }
        dataTools.addView(button("نشانک فعلی") { saveCurrentBookmark() }, LinearLayout.LayoutParams(0, dp(40), 1f))
        dataTools.addView(button("نشانک‌ها") { showBookmarks() }, LinearLayout.LayoutParams(0, dp(40), 1f))
        dataTools.addView(button("تاریخچه") { showHistory() }, LinearLayout.LayoutParams(0, dp(40), 1f))
        root.addView(dataTools)

        security = TextView(this).apply {
            text = "AHM Browser 1.0.1 • 2026 AHM ©"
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
        root.addView(TextView(this).apply {
            text = "2026 AHM © · AHM Browser"
            textSize = 10f
            gravity = Gravity.CENTER
            setTextColor(0xFF9EB2CE.toInt())
            setPadding(dp(4), dp(4), dp(4), dp(4))
        }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(22)))
        setContentView(root)
        openIncomingIntent(intent)
    }


    private fun showAccountDialog() {
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(12), dp(20), dp(8))
        }
        val username = EditText(this).apply {
            hint = "نام کاربری"
            setSingleLine(true)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_NORMAL
            setTextColor(Color.WHITE)
        }
        val password = EditText(this).apply {
            hint = "گذرواژه (حداقل ۱۲ نویسه)"
            setSingleLine(true)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            setTextColor(Color.WHITE)
        }
        val deleteName = EditText(this).apply {
            hint = "برای حذف حساب، نام کاربری را وارد کن"
            setSingleLine(true)
            setTextColor(Color.WHITE)
        }
        val status = TextView(this).apply {
            text = "در حال بررسی وضعیت حساب..."
            setTextColor(0xFF9EB2CE.toInt())
            setPadding(0, dp(10), 0, dp(8))
        }
        content.addView(TextView(this).apply {
            text = "ساخت حساب کاملاً اختیاری است. بدون حساب می‌توانی از مرورگر و داده‌های محلی استفاده کنی. حساب AHM فقط برای همگام‌سازی بین دستگاه‌هاست؛ همگام‌سازی ابری هنوز در حال تکمیل است."
            setTextColor(0xFFB8C7DC.toInt())
            setPadding(0, 0, 0, dp(12))
        })
        content.addView(username)
        content.addView(password)
        content.addView(status)
        val scroll = ScrollView(this).apply { isFillViewport = true; addView(content) }

        val dialog = AlertDialog.Builder(this)
            .setTitle("حساب AHM · همگام‌سازی اختیاری")
            .setView(scroll)
            .setPositiveButton("بستن", null)
            .create()

        fun runAccountTask(action: () -> JSONObject, onSuccess: (JSONObject) -> Unit = {}) {
            status.text = "در حال ارتباط امن با سرویس حساب..."
            Thread {
                try {
                    val result = action()
                    runOnUiThread { onSuccess(result) }
                } catch (error: Exception) {
                    runOnUiThread { status.text = error.message ?: "عملیات حساب ناموفق بود." }
                }
            }.start()
        }

        fun addAction(label: String, action: () -> Unit) {
            content.addView(Button(this).apply {
                text = label
                isAllCaps = false
                setOnClickListener { action() }
            })
        }

        addAction("ورود با نام کاربری") {
            val user = username.text.toString().trim()
            val pass = password.text.toString()
            if (user.isBlank() || pass.isBlank()) {
                status.text = "نام کاربری و گذرواژه را وارد کن."
            } else {
                runAccountTask({ AccountRepository.login(this, user, pass) }) {
                    status.text = "ورود موفق بود: " + it.optJSONObject("account")?.optString("login", user)
                    password.text.clear()
                }
            }
        }

        addAction("ساخت حساب جدید") {
            val user = username.text.toString().trim()
            val pass = password.text.toString()
            if (user.isBlank() || pass.length < 12) {
                status.text = "نام کاربری را وارد کن و گذرواژه‌ای با حداقل ۱۲ نویسه انتخاب کن."
            } else {
                runAccountTask({ AccountRepository.register(this, user, pass) }) {
                    status.text = "حساب AHM ساخته شد: " + it.optJSONObject("account")?.optString("login", user)
                    password.text.clear()
                }
            }
        }

        addAction("ورود با GitHub") {
            awaitingGitHubCallback = true
            dialog.dismiss()
            browser.loadUrl(API_ORIGIN + "/auth/github/start")
        }

        addAction("پیوند GitHub به حساب فعلی") {
            if (AccountSessionStore.load(this) == null) {
                status.text = "ابتدا وارد حساب AHM شو."
            } else {
                awaitingGitHubCallback = true
                dialog.dismiss()
                browser.loadUrl(API_ORIGIN + "/auth/github/start?mode=link")
            }
        }

        addAction("خروج از حساب") {
            runAccountTask({ AccountRepository.logout(this) }) {
                status.text = "از حساب خارج شدی."
            }
        }

        addAction("خروج از همهٔ دستگاه‌ها") {
            runAccountTask({ AccountRepository.logoutAll(this) }) {
                status.text = "همهٔ نشست‌های حساب باطل شدند."
            }
        }

        content.addView(deleteName)
        addAction("حذف حساب و داده‌های ابری") {
            val confirm = deleteName.text.toString().trim()
            if (confirm.isBlank()) {
                status.text = "نام کاربری را برای تأیید حذف وارد کن."
            } else {
                AlertDialog.Builder(this)
                    .setTitle("حذف دائمی حساب")
                    .setMessage("حساب AHM و داده‌های همگام‌سازی ابری حذف شوند؟ این کار برگشت‌پذیر نیست.")
                    .setNegativeButton("انصراف", null)
                    .setPositiveButton("حذف حساب") { _, _ ->
                        runAccountTask({ AccountRepository.delete(this, confirm) }) {
                            status.text = "حساب و داده‌های ابری حذف شدند."
                        }
                    }
                    .show()
            }
        }

        dialog.show()
        Thread {
            try {
                val state = AccountRepository.me(this)
                val account = state.optJSONObject("account")
                runOnUiThread {
                    status.text = if (state.optBoolean("authenticated") && account != null) {
                        "واردشده: " + account.optString("login", "حساب AHM")
                    } else {
                        "برای ساخت حساب یا ورود، نام کاربری و گذرواژه را وارد کن."
                    }
                }
            } catch (error: Exception) {
                runOnUiThread { status.text = error.message ?: "وضعیت حساب در دسترس نیست." }
            }
        }.start()
    }

    private fun openIncomingIntent(source: android.content.Intent?) {
        val raw = source?.dataString
        if (raw.isNullOrBlank()) {
            browser.loadUrl(HOME_URL)
            return
        }
        val target = if (raw.startsWith("http://", true)) {
            "https://" + raw.substringAfter("://")
        } else raw
        if (isAllowedHttps(target)) {
            address.setText(target)
            browser.loadUrl(target)
        } else {
            Toast.makeText(this, "فقط نشانی‌های امن HTTPS پذیرفته می‌شوند.", Toast.LENGTH_LONG).show()
            browser.loadUrl(HOME_URL)
        }
    }

    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (::browser.isInitialized) openIncomingIntent(intent)
    }

    private fun openReaderMode() {
        val script = """
            (() => {
              const candidates = [...document.querySelectorAll("article,main,[role='main']")];
              const root = candidates.sort((a,b) => (b.innerText || "").length - (a.innerText || "").length)[0] || document.body;
              return { title: document.title || "حالت مطالعه", text: (root?.innerText || "").slice(0, 100000) };
            })()
        """.trimIndent()
        browser.evaluateJavascript(script) { raw ->
            try {
                val data = org.json.JSONObject(raw ?: "{}")
                val title = data.optString("title", "حالت مطالعه")
                val text = data.optString("text", "")
                if (text.isBlank()) {
                    Toast.makeText(this, "متنی برای نمایش پیدا نشد.", Toast.LENGTH_SHORT).show()
                    return@evaluateJavascript
                }
                val content = TextView(this).apply {
                    this.text = text
                    textSize = 17f
                    setTextColor(Color.rgb(28, 38, 54))
                    setPadding(dp(18), dp(14), dp(18), dp(14))
                }
                val scroll = ScrollView(this).apply { addView(content) }
                AlertDialog.Builder(this)
                    .setTitle(title)
                    .setView(scroll)
                    .setPositiveButton("بستن", null)
                    .show()
            } catch (_: Exception) {
                Toast.makeText(this, "حالت مطالعه برای این صفحه در دسترس نیست.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun translateCurrentPage() {
        val current = browser.url ?: return
        if (!current.startsWith("https://")) return
        val translated = "https://translate.google.com/translate?sl=auto&tl=fa&u=" + Uri.encode(current)
        browser.loadUrl(translated)
    }

    private fun enterVideoPip() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            Toast.makeText(this, "تصویر در تصویر به Android 8 یا جدیدتر نیاز دارد.", Toast.LENGTH_SHORT).show()
            return
        }
        browser.evaluateJavascript(
            "(() => { const videos=[...document.querySelectorAll('video')]; return videos.some(v => !v.paused && v.readyState >= 2 && v.videoWidth > 0); })()"
        ) { result ->
            if (result == "true") {
                val params = PictureInPictureParams.Builder()
                    .setAspectRatio(Rational(16, 9))
                    .build()
                enterPictureInPictureMode(params)
            } else {
                Toast.makeText(this, "ابتدا یک ویدیوی قابل‌پخش را اجرا کن.", Toast.LENGTH_SHORT).show()
            }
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

            override fun onPageFinished(view: WebView, url: String) {
                if (isAllowedHttps(url) && !url.startsWith(API_ORIGIN)) {
                    dataStore.addHistory(view.title.orEmpty(), url)
                }
                if (awaitingGitHubCallback && url == API_ORIGIN + "/v1/me") {
                    CookieManager.getInstance().flush()
                    val cookie = CookieManager.getInstance().getCookie(API_ORIGIN)
                    if (AccountRepository.acceptWebViewSession(this@BrowserActivity, cookie)) {
                        awaitingGitHubCallback = false
                        Toast.makeText(this@BrowserActivity, "ورود با GitHub موفق بود.", Toast.LENGTH_LONG).show()
                        view.post { view.loadUrl(HOME_URL) }
                    } else {
                        awaitingGitHubCallback = false
                        Toast.makeText(this@BrowserActivity, "نشست ورود GitHub دریافت نشد؛ دوباره تلاش کن.", Toast.LENGTH_LONG).show()
                    }
                }
            }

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

    private fun saveCurrentBookmark() {
        val url = browser.url ?: return
        if (!isAllowedHttps(url) || url.startsWith(API_ORIGIN)) {
            Toast.makeText(this, "این صفحه را نمی‌توان نشانک کرد.", Toast.LENGTH_SHORT).show()
            return
        }
        val saved = dataStore.addBookmark(browser.title.orEmpty(), url)
        Toast.makeText(
            this,
            if (saved) "نشانک روی همین دستگاه ذخیره شد." else "ذخیرهٔ نشانک ناموفق بود.",
            Toast.LENGTH_SHORT
        ).show()
    }

    private fun showBookmarks() {
        val entries = dataStore.listBookmarks()
        if (entries.isEmpty()) {
            Toast.makeText(this, "هنوز نشانکی ذخیره نشده است.", Toast.LENGTH_SHORT).show()
            return
        }
        AlertDialog.Builder(this)
            .setTitle("نشانک‌های محلی")
            .setItems(entries.map { "${it.title}\\n${it.url}" }.toTypedArray()) { _, index ->
                browser.loadUrl(entries[index].url)
            }
            .setPositiveButton("بستن", null)
            .show()
    }

    private fun showHistory() {
        val entries = dataStore.listHistory()
        val builder = AlertDialog.Builder(this).setTitle("تاریخچهٔ محلی")
        if (entries.isEmpty()) {
            builder.setMessage("تاریخچه خالی است.")
        } else {
            builder.setItems(entries.map { "${it.title}\\n${it.url}" }.toTypedArray()) { _, index ->
                browser.loadUrl(entries[index].url)
            }
            builder.setNegativeButton("پاک‌کردن تاریخچه") { _, _ ->
                AlertDialog.Builder(this)
                    .setTitle("پاک‌کردن تاریخچه")
                    .setMessage("تاریخچهٔ محلی این دستگاه پاک شود؟")
                    .setNegativeButton("انصراف", null)
                    .setPositiveButton("پاک‌کردن") { _, _ ->
                        dataStore.clearHistory()
                        Toast.makeText(this, "تاریخچه پاک شد.", Toast.LENGTH_SHORT).show()
                    }
                    .show()
            }
        }
        builder.setPositiveButton("بستن", null).show()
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
        private const val API_ORIGIN = "https://ahm-browser-api.ahmterra.workers.dev"
        private val DOMAIN_PATTERN = Regex("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")
    }
}
