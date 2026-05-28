package com.veris.mobile.tools

import android.content.Context
import com.veris.mobile.workspace.WorkspacePaths
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object MemoryTool {

    private val formatter = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)

    fun write(context: Context, command: ToolCommand): ToolResult {
        val content = command.args["content"]
            ?: return ToolResult.fail(command.tool, "Missing memory content.")

        val memoryFile = File(WorkspacePaths.memory(context), "memory.md")
        memoryFile.parentFile?.mkdirs()

        val line = "\n## ${formatter.format(Date())}\n$content\n"
        memoryFile.appendText(line)

        return ToolResult.ok(command.tool, "Memory saved locally.")
    }

    fun search(context: Context, command: ToolCommand): ToolResult {
        val query = command.args["query"]
            ?: return ToolResult.fail(command.tool, "Missing query.")

        val memoryFile = File(WorkspacePaths.memory(context), "memory.md")

        if (!memoryFile.exists()) {
            return ToolResult.ok(command.tool, "No memory file yet.")
        }

        val matches = memoryFile.readLines()
            .filter { it.contains(query, ignoreCase = true) }
            .joinToString("\n")

        return ToolResult.ok(
            command.tool,
            matches.ifBlank { "No matching memory found." }
        )
    }
}
