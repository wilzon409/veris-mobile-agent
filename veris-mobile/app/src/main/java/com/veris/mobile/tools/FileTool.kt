package com.veris.mobile.tools

import android.content.Context
import com.veris.mobile.workspace.WorkspacePaths
import java.io.File

object FileTool {

    fun list(context: Context, command: ToolCommand): ToolResult {
        val path = command.args["path"] ?: WorkspacePaths.root(context).absolutePath
        val target = safeFile(context, path)

        if (!target.exists()) {
            return ToolResult.fail(command.tool, "Path does not exist: $path")
        }

        if (!target.isDirectory) {
            return ToolResult.fail(command.tool, "Path is not a directory: $path")
        }

        val output = target.listFiles()
            ?.joinToString("\n") { file ->
                val type = if (file.isDirectory) "[DIR]" else "[FILE]"
                "$type ${file.name} (${file.length()} bytes)"
            }
            ?: "No files."

        return ToolResult.ok(command.tool, output)
    }

    fun read(context: Context, command: ToolCommand): ToolResult {
        val path = command.args["path"]
            ?: return ToolResult.fail(command.tool, "Missing path.")

        val target = safeFile(context, path)

        if (!target.exists()) {
            return ToolResult.fail(command.tool, "File does not exist: $path")
        }

        if (!target.isFile) {
            return ToolResult.fail(command.tool, "Not a file: $path")
        }

        return ToolResult.ok(command.tool, target.readText())
    }

    fun write(context: Context, command: ToolCommand): ToolResult {
        val path = command.args["path"]
            ?: return ToolResult.fail(command.tool, "Missing path.")

        val content = command.args["content"]
            ?: return ToolResult.fail(command.tool, "Missing content.")

        val target = safeFile(context, path)

        target.parentFile?.mkdirs()
        target.writeText(content)

        return ToolResult.ok(command.tool, "Wrote file: ${target.absolutePath}")
    }

    private fun safeFile(context: Context, path: String): File {
        val root = WorkspacePaths.root(context).canonicalFile
        val target = File(path).canonicalFile

        if (!target.absolutePath.startsWith(root.absolutePath)) {
            throw SecurityException("Path outside Veris workspace is blocked: $path")
        }

        return target
    }
}
