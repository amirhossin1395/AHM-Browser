// Copyright © 2026 AHM
package com.ahm.browser

import android.content.Context
import android.util.Base64
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.nio.charset.StandardCharsets
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties

private const val AHM_API_ORIGIN = "https://ahm-browser-api.ahmterra.workers.dev"

internal object AccountSessionStore {
    private const val KEY_ALIAS = "ahm_browser_account_session_v1"
    private const val PREFS = "ahm_account_session"
    private const val IV_KEY = "iv"
    private const val DATA_KEY = "ciphertext"

    private fun keyStore(): KeyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }

    private fun secretKey(): SecretKey {
        val store = keyStore()
        val existing = store.getKey(KEY_ALIAS, null) as? SecretKey
        if (existing != null) return existing
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        generator.init(
            KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setRandomizedEncryptionRequired(true)
                .build()
        )
        return generator.generateKey()
    }

    @Synchronized
    fun save(context: Context, token: String) {
        require(token.length in 32..256) { "نشست حساب معتبر نیست." }
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, secretKey())
        val encrypted = cipher.doFinal(token.toByteArray(StandardCharsets.UTF_8))
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString(IV_KEY, Base64.encodeToString(cipher.iv, Base64.NO_WRAP))
            .putString(DATA_KEY, Base64.encodeToString(encrypted, Base64.NO_WRAP))
            .apply()
    }

    @Synchronized
    fun load(context: Context): String? {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val ivText = prefs.getString(IV_KEY, null) ?: return null
        val dataText = prefs.getString(DATA_KEY, null) ?: return null
        return try {
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(
                Cipher.DECRYPT_MODE,
                secretKey(),
                GCMParameterSpec(128, Base64.decode(ivText, Base64.NO_WRAP))
            )
            String(cipher.doFinal(Base64.decode(dataText, Base64.NO_WRAP)), StandardCharsets.UTF_8)
        } catch (_: Exception) {
            clear(context)
            null
        }
    }

    @Synchronized
    fun clear(context: Context) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply()
        try { keyStore().deleteEntry(KEY_ALIAS) } catch (_: Exception) {}
    }
}

internal object AccountRepository {
    private fun request(
        context: Context,
        path: String,
        method: String = "GET",
        body: JSONObject? = null,
        authenticated: Boolean = true
    ): JSONObject {
        val connection = (URL(AHM_API_ORIGIN + path).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 15000
            readTimeout = 20000
            instanceFollowRedirects = false
            setRequestProperty("Accept", "application/json")
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=utf-8")
            }
            if (authenticated) {
                AccountSessionStore.load(context)?.let {
                    setRequestProperty("Authorization", "Bearer $it")
                }
            }
        }
        try {
            if (body != null) {
                connection.outputStream.use { it.write(body.toString().toByteArray(StandardCharsets.UTF_8)) }
            }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(StandardCharsets.UTF_8)?.use { it.readText() }.orEmpty()
            val result = try { JSONObject(text) } catch (_: Exception) { JSONObject() }

            val setCookie = connection.getHeaderField("Set-Cookie")
            if (!setCookie.isNullOrBlank()) {
                val match = Regex("(?:^|[,;]\\s*)ahm_session=([^;,\\s]+)").find(setCookie)
                val token = match?.groupValues?.getOrNull(1)
                if (!token.isNullOrBlank()) AccountSessionStore.save(context, token)
                if (setCookie.contains("Max-Age=0")) AccountSessionStore.clear(context)
            }
            if (status !in 200..299) {
                if (status == 401 && authenticated) AccountSessionStore.clear(context)
                throw IllegalStateException(
                    result.optString("message").ifBlank { result.optString("error", "ارتباط با حساب AHM ناموفق بود.") }
                )
            }
            return result
        } finally {
            connection.disconnect()
        }
    }

    fun register(context: Context, username: String, password: String): JSONObject =
        request(context, "/v1/auth/register", "POST",
            JSONObject().put("username", username).put("password", password), false)

    fun login(context: Context, username: String, password: String): JSONObject =
        request(context, "/v1/auth/login", "POST",
            JSONObject().put("username", username).put("password", password), false)

    fun me(context: Context): JSONObject {
        if (AccountSessionStore.load(context) == null) return JSONObject().put("authenticated", false)
        val result = request(context, "/v1/me")
        return JSONObject().put("authenticated", true).put("account", result.optJSONObject("account"))
    }

    fun logout(context: Context): JSONObject {
        return try {
            request(context, "/v1/auth/logout", "POST", JSONObject())
        } finally {
            AccountSessionStore.clear(context)
        }
    }

    fun logoutAll(context: Context): JSONObject {
        return try {
            request(context, "/v1/auth/logout-all", "POST", JSONObject())
        } finally {
            AccountSessionStore.clear(context)
        }
    }

    fun delete(context: Context, username: String): JSONObject {
        val result = request(
            context, "/v1/account/delete", "POST",
            JSONObject().put("confirmUsername", username)
        )
        AccountSessionStore.clear(context)
        return result
    }

    fun acceptWebViewSession(context: Context, cookieHeader: String?): Boolean {
        if (cookieHeader.isNullOrBlank()) return false
        val match = Regex("(?:^|;\\s*)ahm_session=([^;\\s]+)").find(cookieHeader)
        val token = match?.groupValues?.getOrNull(1) ?: return false
        return try {
            AccountSessionStore.save(context, token)
            true
        } catch (_: Exception) {
            false
        }
    }
}
