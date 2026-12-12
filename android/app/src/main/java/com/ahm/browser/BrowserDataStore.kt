// Copyright © 2026 AHM
package com.ahm.browser

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import java.net.URI

internal data class LocalBrowserEntry(
    val id: Long,
    val title: String,
    val url: String,
    val timestamp: Long
)

/**
 * Local-only browser data. It never requires an AHM account and never uploads
 * browsing data. Private browsing uses a separate Activity and does not call it.
 */
internal class BrowserDataStore(context: Context) :
    SQLiteOpenHelper(context.applicationContext, "ahm-browser-local.db", null, 1) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            "CREATE TABLE bookmarks (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "title TEXT NOT NULL, url TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL)"
        )
        db.execSQL(
            "CREATE TABLE history (" +
                "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                "title TEXT NOT NULL, url TEXT NOT NULL, visited_at INTEGER NOT NULL)"
        )
        db.execSQL("CREATE INDEX history_visited_idx ON history(visited_at DESC)")
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        // Additive migrations only. Existing local user data must be preserved.
    }

    @Synchronized
    fun addBookmark(title: String, rawUrl: String): Boolean {
        val url = safeHttpsUrl(rawUrl) ?: return false
        val values = ContentValues().apply {
            put("title", safeTitle(title, url))
            put("url", url)
            put("created_at", System.currentTimeMillis())
        }
        val result = writableDatabase.insertWithOnConflict(
            "bookmarks", null, values, SQLiteDatabase.CONFLICT_REPLACE
        )
        return result != -1L
    }

    @Synchronized
    fun listBookmarks(): List<LocalBrowserEntry> =
        readEntries("SELECT id,title,url,created_at FROM bookmarks ORDER BY created_at DESC LIMIT 2000")

    @Synchronized
    fun removeBookmark(id: Long): Boolean =
        writableDatabase.delete("bookmarks", "id=?", arrayOf(id.toString())) > 0

    @Synchronized
    fun addHistory(title: String, rawUrl: String) {
        val url = safeHttpsUrl(rawUrl) ?: return
        val values = ContentValues().apply {
            put("title", safeTitle(title, url))
            put("url", url)
            put("visited_at", System.currentTimeMillis())
        }
        writableDatabase.insert("history", null, values)
        writableDatabase.execSQL(
            "DELETE FROM history WHERE id NOT IN " +
                "(SELECT id FROM history ORDER BY visited_at DESC LIMIT 2000)"
        )
    }

    @Synchronized
    fun listHistory(): List<LocalBrowserEntry> =
        readEntries("SELECT id,title,url,visited_at FROM history ORDER BY visited_at DESC LIMIT 500")

    @Synchronized
    fun clearHistory() {
        writableDatabase.delete("history", null, null)
    }

    private fun readEntries(sql: String): List<LocalBrowserEntry> {
        val result = mutableListOf<LocalBrowserEntry>()
        readableDatabase.rawQuery(sql, null).use { cursor ->
            while (cursor.moveToNext()) {
                result += LocalBrowserEntry(
                    id = cursor.getLong(0),
                    title = cursor.getString(1),
                    url = cursor.getString(2),
                    timestamp = cursor.getLong(3)
                )
            }
        }
        return result
    }

    private fun safeHttpsUrl(raw: String): String? = try {
        val uri = URI(raw)
        if (!uri.scheme.equals("https", true) || uri.host.isNullOrBlank() ||
            uri.rawUserInfo != null || raw.length > 2048) null
        else uri.toASCIIString()
    } catch (_: Exception) {
        null
    }

    private fun safeTitle(title: String, fallback: String): String =
        title.trim().take(256).ifBlank { fallback.take(256) }
}
