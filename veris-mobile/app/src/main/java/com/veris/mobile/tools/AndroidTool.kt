package com.veris.mobile.tools

import android.content.Context
import android.content.Intent

object AndroidTool {

    fun openApp(context: Context, command: ToolCommand): ToolResult {
        val packageName = command.args["packageName"]
            ?: return ToolResult.fail(command.tool, "Missing packageName.")

        val intent: Intent = context.packageManager.getLaunchIntentForPackage(packageName)
            ?: return ToolResult.fail(command.tool, "App not found: $packageName")

        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)

        return ToolResult.ok(command.tool, "Opened app: $packageName")
    }
}
