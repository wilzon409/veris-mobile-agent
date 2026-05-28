package com.veris.mobile.workspace

import android.content.Context
import java.io.File

object WorkspacePaths {

    fun root(context: Context): File =
        File(context.filesDir, "veris_workspace")

    fun models(context: Context): File =
        File(root(context), "models")

    fun memory(context: Context): File =
        File(root(context), "memory")

    fun logs(context: Context): File =
        File(root(context), "logs")

    fun skills(context: Context): File =
        File(root(context), "skills")

    fun projects(context: Context): File =
        File(root(context), "projects")

    fun artifacts(context: Context): File =
        File(root(context), "artifacts")

    fun config(context: Context): File =
        File(root(context), "config")

    fun bin(context: Context): File =
        File(root(context), "bin")

    fun modelsConfig(context: Context): File =
        File(config(context), "models.json")

    fun auditLog(context: Context): File =
        File(logs(context), "audit.log")

    fun systemLog(context: Context): File =
        File(logs(context), "system.log")

    fun ensureAll(context: Context) {
        listOf(
            root(context),
            models(context),
            memory(context),
            logs(context),
            skills(context),
            projects(context),
            artifacts(context),
            config(context),
            bin(context)
        ).forEach { folder ->
            if (!folder.exists()) folder.mkdirs()
        }
    }
}
