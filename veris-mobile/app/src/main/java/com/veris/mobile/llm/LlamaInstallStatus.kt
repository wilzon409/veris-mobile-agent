package com.veris.mobile.llm

data class LlamaInstallStatus(
    val isInstalled: Boolean,
    val binaryPath: String,
    val isExecutable: Boolean,
    val canExecuteTest: Boolean = false,
    val testOutput: String? = null
)
