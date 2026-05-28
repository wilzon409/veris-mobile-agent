package com.veris.mobile.tools

data class ToolResult(
    val success: Boolean,
    val tool: String,
    val output: String,
    val error: String? = null,
    val timestamp: Long = System.currentTimeMillis()
) {
    companion object {
        fun ok(tool: String, output: String): ToolResult {
            return ToolResult(
                success = true,
                tool = tool,
                output = output
            )
        }

        fun fail(tool: String, error: String): ToolResult {
            return ToolResult(
                success = false,
                tool = tool,
                output = "",
                error = error
            )
        }
    }
}
