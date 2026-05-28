package com.veris.mobile.tools

import android.content.Context
import com.veris.mobile.security.ApprovalGate
import com.veris.mobile.workspace.AuditLogger

object ToolRouter {

    suspend fun run(
        context: Context,
        command: ToolCommand
    ): ToolResult {

        if (!ApprovalGate.canRun(command, command.approved)) {
            val reason = ApprovalGate.blockReason(command)

            AuditLogger.log(
                context = context,
                type = "tool_blocked",
                message = "${command.tool}: $reason"
            )

            return ToolResult.fail(command.tool, reason)
        }

        AuditLogger.log(
            context = context,
            type = "tool_start",
            message = "Running ${command.tool} args=${command.args}"
        )

        val result = when (command.tool) {
            "files.list" -> FileTool.list(context, command)
            "files.read" -> FileTool.read(context, command)
            "files.write" -> FileTool.write(context, command)

            "memory.write" -> MemoryTool.write(context, command)
            "memory.search" -> MemoryTool.search(context, command)

            "android.open_app" -> AndroidTool.openApp(context, command)

            else -> ToolResult.fail(command.tool, "Unknown tool: ${command.tool}")
        }

        AuditLogger.log(
            context = context,
            type = "tool_result",
            message = "${command.tool}: success=${result.success}, error=${result.error}"
        )

        return result
    }
}
