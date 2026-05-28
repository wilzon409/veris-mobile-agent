package com.veris.mobile.tools

data class ToolCommand(
    val id: String,
    val tool: String,
    val args: Map<String, String> = emptyMap(),
    val approved: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)
