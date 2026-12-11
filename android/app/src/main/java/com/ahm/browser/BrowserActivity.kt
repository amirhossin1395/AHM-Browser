// © 2026 AHM Browser
// Android browser tab/session work is maintained in this activity.
package com.ahm.browser

import android.app.Activity
import android.app.AlertDialog
import android.app.DownloadManager
import android.graphics.Color
import android.net.Uri
import android.content.Intent
import android.content.ContentValues
import android.provider.MediaStore
import android.os.Environment
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.net.InetAddress
import org.json.JSONObject
import org.json.JSONArray
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.SslErrorHandler
import android.webkit.SafeBrowsingResponse
import android.net.http.SslError
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import android.webkit.URLUtil
import android.widget.Button
import android.widget.ArrayAdapter
import android.widget.Spinner
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.HorizontalScrollView
import android.widget.TextView
import android.widget.Toast
import android.widget.ImageView
import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import com.google.zxing.BarcodeFormat
import com.google.zxing.MultiFormatWriter
import kotlin.concurrent.thread
import androidx.webkit.ProxyConfig
import androidx.webkit.ProxyController
import androidx.webkit.WebViewFeature
import androidx.webkit.WebViewCompat
import androidx.webkit.ProfileStore
import java.util.concurrent.Executor

class BrowserActivity : Activity() {
    private lateinit var browser: WebView
    private lateinit var address: EditText
    private lateinit var security: TextView
    private lateinit var rootLayout: LinearLayout
    private lateinit var tabStrip: LinearLayout
    private lateinit var webViewContainer: LinearLayout
    private val tabs = mutableListOf<BrowserTab>()
    private var nextTabId = 1
    private var activeTabId = 0
    private val userProfiles = mutableListOf("ahm-main")
    private var activeProfileName = "ahm-main"
    private data class BrowserTab(val id: Int, val view: WebView, var title: String, var url: String, val profileName: String)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(8, 13, 24)
        window.navigationBarColor = Color.rgb(8, 13, 24)

        rootLayout = LinearLayout(this).apply {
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
        val proxy = button("پروکسی") { showProxySettings() }
        val developer = button("توسعه‌دهنده") { showDeveloperSettings() }
        val tools = button("ابزارها") { showInternalTools() }
        val addTab = button("+") { createTab(HOME_URL) }
        val showTabs = button("زبانه‌ها") { showTabPicker() }

        toolbar.addView(back, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(forward, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(reload, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(home, LinearLayout.LayoutParams(dp(40), dp(48)))
        toolbar.addView(address, LinearLayout.LayoutParams(0, dp(48), 1f))
        toolbar.addView(go, LinearLayout.LayoutParams(dp(56), dp(48)))
        toolbar.addView(proxy, LinearLayout.LayoutParams(dp(76), dp(48)))
        toolbar.addView(developer, LinearLayout.LayoutParams(dp(112), dp(48)))
        toolbar.addView(addTab, LinearLayout.LayoutParams(dp(44), dp(48)))
        toolbar.addView(showTabs, LinearLayout.LayoutParams(dp(82), dp(48)))

        rootLayout.addView(toolbar)
        val repository = button("مخزن رسمی AHM") {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(REPOSITORY_URL)))
        }
        rootLayout.addView(repository, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))
        rootLayout.addView(tools, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))
        val downloads = button("مدیریت دانلودها") { showDownloads() }
        val privateMode = button("حالت خصوصی") { startActivity(Intent(this, PrivateBrowserActivity::class.java)) }
        val profiles = button("پروفایل‌ها") { showProfileManager() }
        rootLayout.addView(downloads, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))
        rootLayout.addView(privateMode, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))
        rootLayout.addView(profiles, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))
        val weather = button("آب‌وهوای شهر  •  © 2026") { showWeather() }
        rootLayout.addView(weather, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))

        security = TextView(this).apply {
            text = "AHM Browser 1.00  •  © 2026 AHM Browser"
            textSize = 11f
            setTextColor(0xFF9EB2CE.toInt())
            setPadding(dp(8), dp(5), dp(8), dp(5))
        }
        rootLayout.addView(security)

        WebView.setWebContentsDebuggingEnabled(getSharedPreferences("ahm_developer", MODE_PRIVATE).getBoolean("web_debug", false))
        webViewContainer = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        tabStrip = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, dp(3), 0, dp(3)) }
        val tabScroll = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false; addView(tabStrip) }
        webViewContainer.addView(tabScroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(42)))
        rootLayout.addView(webViewContainer, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))
        setContentView(rootLayout)
        loadProfiles()
        restoreTabSession()
        applySavedProxy { activeTab()?.view?.reload() }
    }


    private fun showDeveloperSettings() {
        val info = "AHM Browser 1.00\nبرنامه‌نویس: امیرحسین حاجی مرادخانی\nAndroid SDK: ${Build.VERSION.SDK_INT}\nWebView: ${(if (Build.VERSION.SDK_INT >= 26) WebView.getCurrentWebViewPackage()?.versionName else null) ?: "نامشخص"}\n\nAHM Protocol در مرحلهٔ پیش‌نویس است و هنوز پروتکل عمومی اینترنت نیست.\n© 2026 AHM Browser"
        val check = android.widget.CheckBox(this).apply {
            text = "فعال‌سازی WebView debugging (فقط برای توسعه)"
            isChecked = getSharedPreferences("ahm_developer", MODE_PRIVATE).getBoolean("web_debug", false)
            setTextColor(Color.WHITE)
        }
        val layout = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(12), dp(20), dp(8)); addView(TextView(this@BrowserActivity).apply { text = info; setTextColor(Color.WHITE) }); addView(check) }
        AlertDialog.Builder(this).setTitle("AHM Developer Center").setView(layout)
            .setNegativeButton("بستن", null).setPositiveButton("ذخیره") { _, _ ->
                getSharedPreferences("ahm_developer", MODE_PRIVATE).edit().putBoolean("web_debug", check.isChecked).apply()
                WebView.setWebContentsDebuggingEnabled(check.isChecked)
                Toast.makeText(this, "تنظیمات توسعه‌دهنده ذخیره شد.", Toast.LENGTH_SHORT).show()
            }.show()
    }



    // IP-based city detection is approximate, opt-in on each launch, and editable.
    // The IP lookup provider receives the network IP; no GPS permission is requested.
    private fun showWeather() {
        val prefs = getSharedPreferences("ahm_weather", MODE_PRIVATE)
        val city = EditText(this).apply {
            hint = "نام شهر"
            setSingleLine(true)
            setTextColor(Color.WHITE)
            setText(prefs.getString("city", "") ?: "")
        }
        val result = TextView(this).apply {
            setTextColor(0xFFDCEAFF.toInt())
            textSize = 14f
            text = "شهر را وارد کن یا با IP به‌صورت تقریبی تشخیص بده."
            setPadding(0, dp(10), 0, dp(8))
        }
        val detect = Button(this).apply { text = "تشخیص شهر از IP"; isAllCaps = false }
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(12), dp(18), dp(8))
            addView(city); addView(detect); addView(result)
        }
        fun getText(url: String): String {
            val connection = URL(url).openConnection() as java.net.HttpURLConnection
            connection.connectTimeout = 8000; connection.readTimeout = 8000
            connection.setRequestProperty("Accept", "application/json")
            return try { connection.inputStream.bufferedReader().use { it.readText() } }
            finally { connection.disconnect() }
        }
        fun fetchForecast(name: String) {
            val selected = name.trim()
            if (selected.isBlank() || selected.length > 80) { city.error = "نام شهر را وارد کن"; return }
            result.text = "در حال دریافت آب‌وهوا…"
            thread {
                val output = try {
                    val geo = JSONObject(getText("https://geocoding-api.open-meteo.com/v1/search?name=" + Uri.encode(selected) + "&count=1&language=fa&format=json"))
                    val places = geo.optJSONArray("results") ?: throw Exception("شهر پیدا نشد.")
                    if (places.length() == 0) throw Exception("این شهر پیدا نشد.")
                    val place = places.getJSONObject(0)
                    val lat = place.getDouble("latitude"); val lon = place.getDouble("longitude")
                    val query = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto"
                    val current = JSONObject(getText(query)).getJSONObject("current")
                    val code = current.optInt("weather_code")
                    val description = when (code) {
                        0 -> "آسمان صاف"; 1 -> "عمدتاً صاف"; 2 -> "نیمه‌ابری"; 3 -> "ابری"
                        45, 48 -> "مه"; 51, 53, 55 -> "نم‌نم باران"; 61, 63, 65 -> "باران"
                        71, 73, 75 -> "برف"; 80, 81, 82 -> "رگبار"; 95, 96, 99 -> "رعدوبرق"
                        else -> "وضعیت متغیر"
                    }
                    val label = listOf(place.optString("name"), place.optString("admin1"), place.optString("country")).filter { it.isNotBlank() }.joinToString("، ")
                    prefs.edit().putString("city", place.optString("name")).apply()
                    "$label\n$description\nدما: ${current.optDouble("temperature_2m")}°C • احساس‌شده: ${current.optDouble("apparent_temperature")}°C\nرطوبت: ${current.optInt("relative_humidity_2m")}٪ • باد: ${current.optDouble("wind_speed_10m")} km/h\nزمان داده: ${current.optString("time")}"
                } catch (e: Exception) { "دریافت آب‌وهوا ناموفق بود: ${e.message}" }
                runOnUiThread { result.text = output }
            }
        }
        detect.setOnClickListener {
            result.text = "در حال تشخیص تقریبی شهر از IP…"
            thread {
                val detected = try {
                    val data = JSONObject(getText("https://ipapi.co/json/"))
                    val name = data.optString("city")
                    if (name.isBlank()) throw Exception("شهر از IP قابل تشخیص نیست.")
                    name
                } catch (e: Exception) { "" }
                runOnUiThread {
                    if (detected.isBlank()) result.text = "تشخیص IP ناموفق بود؛ شهر را دستی وارد کن."
                    else { city.setText(detected); fetchForecast(detected) }
                }
            }
        }
        AlertDialog.Builder(this).setTitle("AHM Weather • © 2026").setView(content)
            .setNegativeButton("بستن", null).setPositiveButton("نمایش آب‌وهوا", null)
            .create().also { dialog ->
                dialog.setOnShowListener {
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                        val value = city.text.toString()
                        prefs.edit().putString("city", value).apply()
                        fetchForecast(value)
                    }
                }
                dialog.show()
            }
        val savedCity = city.text.toString().trim()
        if (savedCity.isNotBlank()) fetchForecast(savedCity)
        else result.text = "برای حفظ حریم خصوصی، تشخیص شهر فقط پس از فشردن دکمه انجام می‌شود."
    }

    private fun showInternalTools() {
        val options = arrayOf("ساخت QR Code", "تست تأخیر HTTP/HTTPS", "بررسی DNS دامنه")
        AlertDialog.Builder(this).setTitle("آزمایشگاه ابزارهای AHM")
            .setItems(options) { _, which -> when (which) { 0 -> showQrGenerator(); 1 -> showHttpLatencyTest(); else -> showDnsLookup() } }
            .setNegativeButton("بستن", null).show()
    }

    private fun showQrGenerator() {
        val input = EditText(this).apply { hint = "متن یا لینک"; setTextColor(Color.WHITE); setHintTextColor(0xFF9EB2CE.toInt()) }
        val image = ImageView(this).apply { adjustViewBounds = true; scaleType = ImageView.ScaleType.FIT_CENTER; setBackgroundColor(Color.WHITE); visibility = android.view.View.GONE; layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(220)) }
        var generated: Bitmap? = null
        val save = Button(this).apply { text = "ذخیره تصویر QR"; isAllCaps = false; isEnabled = false }
        val layout = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(18), dp(12), dp(18), dp(8)); addView(input); addView(image); addView(save) }
        save.setOnClickListener {
            val bitmap = generated ?: return@setOnClickListener
            try {
                val name = "AHM-QR-${System.currentTimeMillis()}.png"
                val uri = if (Build.VERSION.SDK_INT >= 29) {
                    val values = ContentValues().apply { put(MediaStore.Images.Media.DISPLAY_NAME, name); put(MediaStore.Images.Media.MIME_TYPE, "image/png"); put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AHM Browser") }
                    contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)?.also { dest ->
                        contentResolver.openOutputStream(dest)?.use { stream -> bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream) }
                    }
                } else {
                    val dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES) ?: filesDir
                    if (!dir.exists()) dir.mkdirs()
                    val file = File(dir, name)
                    file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
                    null
                }
                Toast.makeText(this, if (uri != null) "تصویر QR در Pictures/AHM Browser ذخیره شد." else "تصویر در پوشه اختصاصی برنامه ذخیره شد.", Toast.LENGTH_LONG).show()
            } catch (e: Exception) { Toast.makeText(this, "ذخیره ناموفق بود: ${e.message}", Toast.LENGTH_LONG).show() }
        }
        AlertDialog.Builder(this).setTitle("AHM QR Code Studio").setView(layout)
            .setNegativeButton("بستن", null).setPositiveButton("ساخت QR", null).create().also { dialog ->
                dialog.setOnShowListener {
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                        val value = input.text.toString().trim()
                        if (value.isEmpty() || value.length > 2000) { input.error = "متن باید بین ۱ تا ۲۰۰۰ نویسه باشد"; return@setOnClickListener }
                        try {
                            val matrix = MultiFormatWriter().encode(value, BarcodeFormat.QR_CODE, 640, 640)
                            val bitmap = Bitmap.createBitmap(640, 640, Bitmap.Config.ARGB_8888)
                            for (x in 0 until 640) for (y in 0 until 640) bitmap.setPixel(x, y, if (matrix[x, y]) Color.BLACK else Color.WHITE)
                            generated = bitmap; image.setImageBitmap(bitmap); image.visibility = android.view.View.VISIBLE; save.isEnabled = true
                            Toast.makeText(this, "کد QR ساخته شد؛ برای ذخیره روی دکمه «ذخیره تصویر QR» بزن.", Toast.LENGTH_LONG).show()
                        } catch (e: Exception) { Toast.makeText(this, "ساخت QR ناموفق بود: ${e.message}", Toast.LENGTH_LONG).show() }
                    }
                }
                dialog.show()
            }
    }


    private fun showDnsLookup() {
        val input = EditText(this).apply { setSingleLine(true); hint = "example.com"; setTextColor(Color.WHITE) }
        AlertDialog.Builder(this).setTitle("AHM DNS Lookup").setMessage("رکوردهای IP دامنه از DNS سیستم دریافت می‌شوند.")
            .setView(input).setNegativeButton("لغو", null).setPositiveButton("بررسی", null).create().also { dialog ->
                dialog.setOnShowListener {
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                        val host = input.text.toString().trim().removePrefix("https://").removePrefix("http://").substringBefore("/")
                        if (host.isBlank() || host.any { it.isWhitespace() || it in "/@?#;" }) { input.error = "دامنه معتبر نیست"; return@setOnClickListener }
                        dialog.getButton(AlertDialog.BUTTON_POSITIVE).isEnabled = false
                        thread {
                            val result = try { InetAddress.getAllByName(host).map { it.hostAddress }.distinct().joinToString("\n") } catch (e: Exception) { "DNS lookup failed: ${e.message}" }
                            runOnUiThread {
                                dialog.setMessage(result)
                                dialog.getButton(AlertDialog.BUTTON_POSITIVE).text = "بستن"
                                dialog.getButton(AlertDialog.BUTTON_POSITIVE).isEnabled = true
                                dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener { dialog.dismiss() }
                            }
                        }
                    }
                }
                dialog.show()
            }
    }

    private fun showHttpLatencyTest() {
        val input = EditText(this).apply { setSingleLine(true); setText("https://www.google.com"); hint = "https://example.com"; setTextColor(Color.WHITE) }
        AlertDialog.Builder(this).setTitle("AHM HTTPS Latency Test").setMessage("زمان پاسخ HTTPS سنجیده می‌شود؛ این ICMP ping نیست و از تنظیم پروکسی WebView استفاده نمی‌کند.")
            .setView(input).setNegativeButton("لغو", null).setPositiveButton("شروع", null).create().also { dialog ->
                dialog.setOnShowListener {
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                        val raw = input.text.toString().trim()
                        val target = try { URL(if (raw.contains("://")) raw else "https://$raw") } catch (_: Exception) { input.error = "نشانی نامعتبر"; return@setOnClickListener }
                        if (target.protocol != "https" || target.toURI().userInfo != null) { input.error = "برای حفظ امنیت فقط HTTPS مجاز است"; return@setOnClickListener }
                        dialog.getButton(AlertDialog.BUTTON_POSITIVE).isEnabled = false
                        thread {
                            val samples = mutableListOf<Long>()
                            val statuses = mutableListOf<Int>()
                            repeat(3) {
                                var conn: HttpURLConnection? = null
                                try {
                                    val start = System.nanoTime()
                                    conn = target.openConnection() as HttpURLConnection
                                    conn.requestMethod = "HEAD"; conn.connectTimeout = 5000; conn.readTimeout = 5000; conn.instanceFollowRedirects = false
                                    statuses.add(conn.responseCode)
                                    samples.add((System.nanoTime() - start) / 1_000_000)
                                } catch (_: Exception) { } finally { conn?.disconnect() }
                            }
                            runOnUiThread {
                                val result = if (samples.isEmpty()) "اتصال ناموفق؛ همه درخواست‌ها خطا دادند." else
                                    "میانگین: ${samples.average().toInt()} ms\nکمترین: ${samples.minOrNull()} ms\nبیشترین: ${samples.maxOrNull()} ms\nدرصد خطا: ${((3-samples.size)*100/3)}%\nHTTP: ${statuses.joinToString()}"
                                dialog.setMessage(result)
                                dialog.getButton(AlertDialog.BUTTON_POSITIVE).text = "بستن"
                                dialog.getButton(AlertDialog.BUTTON_POSITIVE).isEnabled = true
                                dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener { dialog.dismiss() }
                            }
                        }
                    }
                }
                dialog.show()
            }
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
            Toast.makeText(this, "نسخهٔ WebView دستگاه از پروکسی اختصاصی پشتیبانی نمی‌کند.", Toast.LENGTH_LONG).show()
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
        val modeSpinner = spinner(listOf("پروکسی سیستم", "اتصال مستقیم", "پروکسی اختصاصی"),
            modeValues.indexOf(prefs.getString("mode", "system")).coerceAtLeast(0))
        val typeValues = listOf("http", "https", "socks4", "socks5")
        val typeSpinner = spinner(listOf("HTTP", "HTTPS", "SOCKS4", "SOCKS5"),
            typeValues.indexOf(prefs.getString("type", "http")).coerceAtLeast(0))
        val hostField = field("میزبان یا IP پروکسی", prefs.getString("host", "") ?: "")
        val portField = field("پورت", prefs.getInt("port", 8080).toString()).apply { inputType = android.text.InputType.TYPE_CLASS_NUMBER }
        val bypassField = field("استثناها: localhost, *.example.com", prefs.getString("bypass", "") ?: "")
        content.addView(TextView(this).apply { text = "حالت اتصال"; setTextColor(Color.WHITE) })
        content.addView(modeSpinner)
        content.addView(TextView(this).apply { text = "نوع پروکسی"; setTextColor(Color.WHITE) })
        content.addView(typeSpinner)
        content.addView(hostField)
        content.addView(portField)
        content.addView(bypassField)
        content.addView(TextView(this).apply { text = "احراز هویت پروکسی در Android فعلاً پشتیبانی نمی‌شود. پس از اعمال، با بازکردن یک سایت اتصال را بررسی کن."; setTextColor(0xFF9EB2CE.toInt()); textSize = 12f })
        AlertDialog.Builder(this)
            .setTitle("مدیریت پروکسی اختصاصی AHM")
            .setView(content)
            .setNegativeButton("لغو", null)
            .setPositiveButton("ذخیره و اعمال", null)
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
                            Toast.makeText(this, "میزبان یا پورت پروکسی معتبر نیست.", Toast.LENGTH_LONG).show()
                            return@setOnClickListener
                        }
                        prefs.edit().putString("mode", mode).putString("type", type)
                            .putString("host", host).putInt("port", port ?: 8080)
                            .putString("bypass", bypass).apply()
                        applyProxy(mode, type, host, port ?: 8080, bypass) {
                            Toast.makeText(this, "تنظیمات پروکسی اعمال شد.", Toast.LENGTH_SHORT).show()
                            dialog.dismiss()
                            if (::browser.isInitialized) browser.reload()
                        }
                    }
                }
                dialog.show()
            }
    }

    private fun configureWebView(target: WebView) {
        val settings: WebSettings = target.settings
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
        val profileCookies = if (WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) WebViewCompat.getProfile(target).cookieManager else CookieManager.getInstance()
        profileCookies.setAcceptThirdPartyCookies(target, false)

        target.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                if (TrackerBlocker.shouldBlock(request.url)) return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                !isAllowedHttps(request.url.toString())

            override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean =
                !isAllowedHttps(url)

            override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                tabs.firstOrNull { it.view === view }?.url = url
                if (view === browser) address.setText(url)
                security.text = if (url.startsWith("https://", true))
                    "HTTPS • certificate checked by Android System WebView"
                else "Unsecured connection"
            }

            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
                handler.cancel()
                security.text = "SSL certificate error • connection blocked"
                Toast.makeText(this@BrowserActivity, "SSL certificate is invalid; connection blocked.", Toast.LENGTH_LONG).show()
            }

            @androidx.annotation.RequiresApi(Build.VERSION_CODES.O_MR1)
            override fun onSafeBrowsingHit(
                view: WebView,
                request: WebResourceRequest,
                threatType: Int,
                callback: SafeBrowsingResponse
            ) {
                // Never let a user bypass a Safe Browsing warning in the release build.
                callback.backToSafety(true)
                security.text = "AHM Shield • خطر احتمالی شناسایی شد؛ صفحه مسدود شد"
                Toast.makeText(this@BrowserActivity, "صفحه به‌دلیل هشدار امنیتی مسدود شد.", Toast.LENGTH_LONG).show()
            }

            @androidx.annotation.RequiresApi(Build.VERSION_CODES.O)
            override fun onRenderProcessGone(view: WebView, detail: android.webkit.RenderProcessGoneDetail): Boolean {
                // A crashed renderer must not take down the browser shell. Recreate a clean view.
                runOnUiThread {
                    if (isFinishing || isDestroyed) return@runOnUiThread
                    val tab = tabs.firstOrNull { it.view === view } ?: return@runOnUiThread
                    val index = tabs.indexOf(tab)
                    webViewContainer.removeView(tab.view)
                    tab.view.destroy()
                    val replacement = WebView(this@BrowserActivity)
                    if (WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) {
                        runCatching { WebViewCompat.setProfile(replacement, tab.profileName) }
                    }
                    configureWebView(replacement)
                    val newTab = BrowserTab(tab.id, replacement, "زبانه بازیابی‌شده", HOME_URL, tab.profileName)
                    tabs[index] = newTab
                    webViewContainer.addView(replacement, index + 1, LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f
                    ))
                    if (tab.id == activeTabId) browser = replacement
                    replacement.loadUrl(HOME_URL)
                    renderTabs()
                    security.text = "AHM Shield • زبانه پس از خطای موتور بازیابی شد"
                }
                return true
            }
        }
        target.setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            if (!isAllowedHttps(url)) {
                Toast.makeText(this@BrowserActivity, "فقط دانلود از نشانی HTTPS مجاز است.", Toast.LENGTH_LONG).show()
                return@setDownloadListener
            }
            try {
                val manager = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
                val guessed = URLUtil.guessFileName(url, contentDisposition, mimeType)
                val safeName = guessed.replace(Regex("[^A-Za-z0-9._-]"), "_").take(120).ifBlank { "download" }
                val request = DownloadManager.Request(Uri.parse(url)).apply {
                    setTitle(safeName)
                    setDescription("AHM Browser 1.00")
                    setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    setAllowedOverMetered(true)
                    setAllowedOverRoaming(false)
                    if (!mimeType.isNullOrBlank()) setMimeType(mimeType)
                    if (!userAgent.isNullOrBlank()) addRequestHeader("User-Agent", userAgent)
                    val profileCookies = if (WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) WebViewCompat.getProfile(target).cookieManager else CookieManager.getInstance()
                    profileCookies.getCookie(url)?.let { addRequestHeader("Cookie", it) }
                    setDestinationInExternalFilesDir(this@BrowserActivity, Environment.DIRECTORY_DOWNLOADS, "AHM-" + safeName)
                }
                manager.enqueue(request)
                Toast.makeText(this@BrowserActivity, "دانلود به مدیر دانلود اندروید سپرده شد.", Toast.LENGTH_SHORT).show()
            } catch (error: Exception) {
                Toast.makeText(this@BrowserActivity, "شروع دانلود ناموفق بود: " + error.message, Toast.LENGTH_LONG).show()
            }
        }
        target.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) { request.deny() }
            override fun onReceivedTitle(view: WebView, title: String?) {
                tabs.firstOrNull { it.view === view }?.let { tab ->
                    tab.title = title?.take(80)?.ifBlank { "زبانه جدید" } ?: "زبانه جدید"
                    renderTabs()
                }
            }
        }
    }

    private fun activeTab(): BrowserTab? = tabs.firstOrNull { it.id == activeTabId }

    private fun loadProfiles() {
        val prefs = getSharedPreferences("ahm_profiles", MODE_PRIVATE)
        val stored = runCatching { JSONArray(prefs.getString("names", "[]")) }.getOrNull()
        userProfiles.clear()
        userProfiles.add("ahm-main")
        if (stored != null) {
            for (i in 0 until minOf(stored.length(), 19)) {
                val name = stored.optString(i)
                if (name.matches(Regex("ahm-[a-z0-9-]{1,24}")) && name !in userProfiles) userProfiles.add(name)
            }
        }
        activeProfileName = prefs.getString("active", "ahm-main")?.takeIf { it in userProfiles } ?: "ahm-main"
    }

    private fun saveProfiles() {
        val names = JSONArray()
        userProfiles.filter { it != "ahm-main" }.forEach { names.put(it) }
        getSharedPreferences("ahm_profiles", MODE_PRIVATE).edit()
            .putString("names", names.toString()).putString("active", activeProfileName).apply()
    }

    private fun showProfileManager() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) {
            AlertDialog.Builder(this).setTitle("پروفایل مستقل")
                .setMessage("نسخه WebView دستگاه، API چندپروفایلی را پشتیبانی نمی‌کند. WebView سیستم را به‌روزرسانی کن.")
                .setPositiveButton("باشه", null).show()
            return
        }
        AlertDialog.Builder(this).setTitle("پروفایل‌های مستقل")
            .setItems(userProfiles.toTypedArray()) { _, which ->
                activeProfileName = userProfiles[which]
                saveProfiles()
                createTab(HOME_URL, activeProfileName)
            }
            .setPositiveButton("ساخت پروفایل") { _, _ ->
                val input = EditText(this).apply { hint = "نام انگلیسی؛ مانند work" }
                AlertDialog.Builder(this).setTitle("پروفایل جدید").setView(input)
                    .setPositiveButton("ساخت") { _, _ ->
                        val slug = input.text.toString().trim().lowercase()
                            .replace(Regex("[^a-z0-9-]"), "-").trim('-').take(24)
                        val name = "ahm-" + slug
                        if (slug.isBlank() || userProfiles.size >= 20 || name in userProfiles) {
                            Toast.makeText(this, "نام نامعتبر، تکراری یا تعداد پروفایل‌ها به سقف رسیده است.", Toast.LENGTH_LONG).show()
                        } else {
                            userProfiles.add(name)
                            activeProfileName = name
                            saveProfiles()
                            createTab(HOME_URL, name)
                        }
                    }.setNegativeButton("انصراف", null).show()
            }
            .setNegativeButton("پاکسازی داده‌های پروفایل فعال") { _, _ -> clearActiveProfileData() }
            .setNeutralButton("بستن", null).show()
    }

    private fun clearActiveProfileData() {
        val name = activeProfileName
        if (tabs.any { it.profileName == name }) {
            Toast.makeText(this, "ابتدا همه زبانه‌های این پروفایل را ببند.", Toast.LENGTH_LONG).show()
            return
        }
        try {
            val profile = ProfileStore.getInstance().getProfile(name)
            if (profile == null) {
                Toast.makeText(this, "پروفایل پیدا نشد.", Toast.LENGTH_LONG).show()
                return
            }
            profile.cookieManager.removeAllCookies {
                profile.cookieManager.flush()
                profile.webStorage.deleteAllData()
                Toast.makeText(this, "کوکی‌ها و داده‌های وب این پروفایل پاک شدند.", Toast.LENGTH_LONG).show()
            }
        } catch (error: Exception) {
            Toast.makeText(this, "پاکسازی ناموفق بود: " + error.message, Toast.LENGTH_LONG).show()
        }
    }

    private fun persistTabSession() {
        try {
            val saved = JSONArray()
            var savedActiveIndex = 0
            tabs.take(24).forEach { tab ->
                val currentUrl = tab.view.url ?: tab.url
                if (!isAllowedHttps(currentUrl)) return@forEach
                if (tab.id == activeTabId) savedActiveIndex = saved.length()
                saved.put(JSONObject().put("url", currentUrl).put("profile", tab.profileName))
            }
            getSharedPreferences("ahm_tab_session", MODE_PRIVATE).edit()
                .putString("tabs", saved.toString())
                .putInt("activeIndex", savedActiveIndex)
                .apply()
        } catch (error: Exception) {
            android.util.Log.w("AHM Browser", "Could not save tab session", error)
        }
    }

    private fun restoreTabSession() {
        val prefs = getSharedPreferences("ahm_tab_session", MODE_PRIVATE)
        val raw = prefs.getString("tabs", null)
        var restored = 0
        if (!raw.isNullOrBlank()) {
            try {
                val saved = JSONArray(raw)
                for (i in 0 until minOf(saved.length(), 24)) {
                    val url = saved.optJSONObject(i)?.optString("url").orEmpty()
                    if (!isAllowedHttps(url)) continue
                    val profileName = saved.optJSONObject(i)?.optString("profile")?.takeIf { it in userProfiles } ?: "ahm-main"
                    createTab(url, profileName)
                    restored++
                }
                if (tabs.isNotEmpty()) {
                    val wanted = prefs.getInt("activeIndex", 0).coerceIn(0, tabs.lastIndex)
                    switchTab(tabs[wanted].id)
                }
            } catch (error: Exception) {
                android.util.Log.w("AHM Browser", "Could not restore tab session", error)
            }
        }
        if (restored == 0) createTab(HOME_URL)
    }

    private fun createTab(url: String, profileName: String = activeProfileName) {
        if (tabs.size >= 24) {
            Toast.makeText(this, "حداکثر ۲۴ زبانه باز می‌توانی داشته باشی.", Toast.LENGTH_SHORT).show()
            return
        }
        val web = WebView(this)
        val profileSupported = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)
        val appliedProfile = if (profileSupported) profileName else "ahm-main"
        if (profileSupported) {
            runCatching { WebViewCompat.setProfile(web, appliedProfile) }
                .onFailure { Toast.makeText(this, "پروفایل اعمال نشد: " + it.message, Toast.LENGTH_LONG).show() }
        }
        configureWebView(web)
        val tab = BrowserTab(nextTabId++, web, "زبانه جدید", url, appliedProfile)
        tabs.add(tab)
        webViewContainer.addView(web, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))
        switchTab(tab.id)
        if (url.isNotBlank()) web.loadUrl(url)
    }

    private fun switchTab(id: Int) {
        val selected = tabs.firstOrNull { it.id == id } ?: return
        activeTabId = id
        browser = selected.view
        tabs.forEach { it.view.visibility = if (it.id == id) android.view.View.VISIBLE else android.view.View.GONE }
        address.setText(selected.view.url ?: selected.url)
        renderTabs()
    }

    private fun closeTab(id: Int) {
        val index = tabs.indexOfFirst { it.id == id }
        if (index < 0) return
        val removed = tabs.removeAt(index)
        removed.view.stopLoading()
        removed.view.loadUrl("about:blank")
        removed.view.clearHistory()
        webViewContainer.removeView(removed.view)
        removed.view.destroy()
        if (tabs.isEmpty()) createTab(HOME_URL)
        else if (activeTabId == id) switchTab(tabs[index.coerceAtMost(tabs.lastIndex)].id)
        else renderTabs()
    }

    private fun renderTabs() {
        if (!::tabStrip.isInitialized) return
        tabStrip.removeAllViews()
        tabs.forEachIndexed { index, tab ->
            val chip = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(6), 0, dp(3), 0)
                setBackgroundColor(if (tab.id == activeTabId) 0xFF25466D.toInt() else 0xFF13243D.toInt())
            }
            val select = Button(this).apply {
                text = tab.title.take(18)
                isAllCaps = false
                setTextColor(Color.WHITE)
                setOnClickListener { switchTab(tab.id) }
                setOnLongClickListener { closeTab(tab.id); true }
                setPadding(dp(5), 0, dp(5), 0)
            }
            val close = Button(this).apply {
                text = "×"; isAllCaps = false; setTextColor(0xFFFFB4B4.toInt())
                setOnClickListener { closeTab(tab.id) }
                setPadding(0, 0, 0, 0)
            }
            chip.addView(select, LinearLayout.LayoutParams(dp(112), dp(38)))
            chip.addView(close, LinearLayout.LayoutParams(dp(32), dp(38)))
            tabStrip.addView(chip, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(40)).apply { marginEnd = dp(5) })
        }
    }

    private fun showDownloads() {
        val manager = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
        val cursor = manager.query(DownloadManager.Query())
        val entries = mutableListOf<Triple<Long, String, Int>>()
        cursor.use {
            while (it.moveToNext()) {
                val id = it.getLong(it.getColumnIndexOrThrow(DownloadManager.COLUMN_ID))
                val title = it.getString(it.getColumnIndexOrThrow(DownloadManager.COLUMN_TITLE)) ?: "download"
                val status = it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                val downloaded = it.getLong(it.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                val total = it.getLong(it.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
                val progress = if (total > 0) (downloaded * 100 / total).coerceIn(0, 100).toString() + "%" else downloaded.toString() + " bytes"
                val state = when (status) {
                    DownloadManager.STATUS_PENDING -> "در صف"
                    DownloadManager.STATUS_RUNNING -> "در حال دانلود"
                    DownloadManager.STATUS_PAUSED -> "متوقف"
                    DownloadManager.STATUS_SUCCESSFUL -> "کامل شد"
                    DownloadManager.STATUS_FAILED -> "ناموفق"
                    else -> "نامشخص"
                }
                entries.add(Triple(id, title + "\n" + state + " • " + progress, status))
            }
        }
        if (entries.isEmpty()) {
            AlertDialog.Builder(this).setTitle("مدیریت دانلودهای AHM")
                .setMessage("هنوز دانلودی ثبت نشده است.").setPositiveButton("باشه", null).show()
            return
        }
        AlertDialog.Builder(this).setTitle("مدیریت دانلودهای AHM")
            .setItems(entries.map { it.second }.toTypedArray()) { _, which ->
                val (id, _, status) = entries[which]
                if (status == DownloadManager.STATUS_PENDING || status == DownloadManager.STATUS_RUNNING || status == DownloadManager.STATUS_PAUSED) {
                    AlertDialog.Builder(this).setMessage("این دانلود را لغو می‌کنی؟")
                        .setPositiveButton("لغو دانلود") { _, _ -> manager.remove(id); showDownloads() }
                        .setNegativeButton("بازگشت", null).show()
                } else if (status == DownloadManager.STATUS_SUCCESSFUL) {
                    val uri = manager.getUriForDownloadedFile(id)
                    if (uri != null) {
                        val intent = Intent(Intent.ACTION_VIEW).apply {
                            setDataAndType(uri, contentResolver.getType(uri) ?: "*/*")
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        runCatching { startActivity(intent) }
                            .onFailure { Toast.makeText(this, "برنامه‌ای برای بازکردن فایل پیدا نشد.", Toast.LENGTH_LONG).show() }
                    }
                }
            }.setNegativeButton("بستن", null).show()
    }

    private fun showTabPicker() {
        val labels = tabs.mapIndexed { index, tab -> "${index + 1}. ${tab.title}" }.toTypedArray()
        if (labels.isEmpty()) return
        AlertDialog.Builder(this).setTitle("زبانه‌های باز")
            .setItems(labels) { _, which -> switchTab(tabs[which].id) }
            .setNeutralButton("بستن زبانه فعال") { _, _ -> closeTab(activeTabId) }
            .setNegativeButton("بستن", null).show()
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
        else if (tabs.size > 1) closeTab(activeTabId)
        else super.onBackPressed()
    }

    override fun onPause() {
        persistTabSession()
        super.onPause()
    }

    override fun onDestroy() {
        persistTabSession()
        tabs.toList().forEach { tab -> tab.view.stopLoading(); tab.view.loadUrl("about:blank"); tab.view.clearHistory(); tab.view.removeAllViews(); tab.view.destroy() }
        tabs.clear()
        super.onDestroy()
    }

    companion object {
        private const val HOME_URL = "https://www.google.com"
        private const val REPOSITORY_URL = "https://github.com/amirhossin1395/AHM-Browser"
        private val DOMAIN_PATTERN = Regex("(?i)^[\\w-]+(\\.[\\w-]+)+([/:?#].*)?$")
    }
}
