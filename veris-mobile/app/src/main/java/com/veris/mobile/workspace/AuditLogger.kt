package com.veris.mobile.workspace

import android.content.Context
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object AuditLogger {

    private val formatter = SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS", Locale.US)

    fun log(
        context: Context,
        type: String,
        message: String
    ) {
        try {
            WorkspacePaths.ensureAll(context)

            val timestamp = formatter.format(Date())
            val line = "[$timestamp] [$type] $message\n"

            WorkspacePaths.auditLog(context).appendText(line)
        } catch (_: Exception) {
            // Do not crash app because logging failed.
        }
    }

    fun readRecent(context: Context, maxChars: Int = 8000): String {
        val file = WorkspacePaths.auditLog(context)

        if (!file.exists()) return "No audit log yet."

        val text = file.readText()

        return if (text.length <= maxChars) {
            text
        } else {
            text.takeLast(maxChars)
        }
    }
}
