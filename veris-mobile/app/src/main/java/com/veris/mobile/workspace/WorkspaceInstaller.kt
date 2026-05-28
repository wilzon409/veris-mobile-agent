package com.veris.mobile.workspace

import android.content.Context
import java.io.File

object WorkspaceInstaller {

    fun installIfNeeded(context: Context) {
        WorkspacePaths.ensureAll(context)

        writeIfMissing(
            file = File(WorkspacePaths.root(context), "IDENTITY.md"),
            content = defaultIdentity()
        )

        writeIfMissing(
            file = File(WorkspacePaths.root(context), "SYSTEM_RULES.md"),
            content = defaultSystemRules()
        )

        writeIfMissing(
            file = File(WorkspacePaths.root(context), "MEMORY.md"),
            content = "# Veris Local Memory\n\nNo saved memory yet.\n"
        )

        writeIfMissing(
            file = WorkspacePaths.modelsConfig(context),
            content = """{"models":[]}"""
        )

        AuditLogger.log(
            context = context,
            type = "workspace_install",
            message = "Workspace checked/installed at ${WorkspacePaths.root(context).absolutePath}"
        )
    }

    private fun writeIfMissing(file: File, content: String) {
        if (!file.exists()) {
            file.parentFile?.mkdirs()
            file.writeText(content)
        }
    }

    private fun defaultIdentity(): String {
        return """
            # Veris Mobile Identity
            
            Veris Mobile is a local-first Android AI operator.
            
            Primary rules:
            - Keep user data on-device by default.
            - Do not fake tool execution.
            - Do not fake local model responses.
            - If something is missing, say it is missing.
            - Log all major actions locally.
        """.trimIndent()
    }

    private fun defaultSystemRules(): String {
        return """
            # Veris Mobile Local Rules
            
            1. Local-first by default.
            2. Cloud APIs disabled unless user enables them.
            3. PC sync disabled unless user enables it.
            4. External upload disabled unless user approves it.
            5. Shell execution disabled unless user enables it.
            6. Destructive actions require confirmation.
            7. No silent background data transfer.
            8. All tool calls must be logged.
        """.trimIndent()
    }
}
