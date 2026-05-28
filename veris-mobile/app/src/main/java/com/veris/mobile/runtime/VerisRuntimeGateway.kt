package com.veris.mobile.runtime

import android.content.Context
import com.veris.mobile.llm.ModelRegistry
import com.veris.mobile.tools.ToolCommand
import com.veris.mobile.tools.ToolResult
import com.veris.mobile.tools.ToolRouter
import com.veris.mobile.workspace.WorkspacePaths
import java.io.File

class VerisRuntimeGateway(
    private val context: Context
) {

    fun status(): GatewayStatus {
        return GatewayStatus(
            ok = true,
            workspaceReady = WorkspacePaths.root(context).exists(),
            modelReady = ModelRegistry.selectedModel(context) != null,
            toolsReady = true
        )
    }

    suspend fun runTool(command: ToolCommand): ToolResult {
        return ToolRouter.run(context, command)
    }

    fun workspaceTree(): String {
        val root = WorkspacePaths.root(context)

        if (!root.exists()) return "Workspace missing."

        return root.walkTopDown()
            .take(200)
            .joinToString("\n") { file ->
                val relative = file.relativeTo(root).path
                if (file.isDirectory) "[DIR] $relative" else "[FILE] $relative"
            }
    }

    fun ensureWorkspace() {
        WorkspacePaths.ensureAll(context)
    }
}
