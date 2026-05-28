package com.veris.mobile.llm

import android.content.Context
import android.net.Uri
import com.veris.mobile.workspace.AuditLogger
import com.veris.mobile.workspace.WorkspacePaths
import java.io.File

object ModelImporter {

    fun importFromUri(context: Context, uri: Uri): ModelInfo {
        WorkspacePaths.ensureAll(context)

        val fileName = guessFileName(context, uri)
        require(fileName.endsWith(".gguf", ignoreCase = true)) {
            "Only .gguf model files are supported right now."
        }

        val destination = File(WorkspacePaths.models(context), fileName)

        context.contentResolver.openInputStream(uri).use { input ->
            requireNotNull(input) { "Could not open selected model file." }

            destination.outputStream().use { output ->
                input.copyTo(output)
            }
        }

        val model = ModelRegistry.registerModel(context, destination)

        AuditLogger.log(
            context = context,
            type = "model_import",
            message = "Imported GGUF model: ${destination.absolutePath}"
        )

        return model
    }

    private fun guessFileName(context: Context, uri: Uri): String {
        val fallback = "imported-model-${System.currentTimeMillis()}.gguf"

        val cursor = context.contentResolver.query(uri, null, null, null, null)
            ?: return fallback

        cursor.use {
            val nameIndex = it.getColumnIndex("_display_name")

            if (nameIndex >= 0 && it.moveToFirst()) {
                return it.getString(nameIndex) ?: fallback
            }
        }

        return fallback
    }
}
