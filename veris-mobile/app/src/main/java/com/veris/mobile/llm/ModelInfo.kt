package com.veris.mobile.llm

data class ModelInfo(
    val id: String,
    val name: String,
    val fileName: String,
    val absolutePath: String,
    val engine: String = "llama.cpp",
    val format: String = "gguf",
    val sizeBytes: Long = 0L,
    val installed: Boolean = true,
    val selected: Boolean = false
)
