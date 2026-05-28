package com.veris.mobile.llm

import android.content.Context
import com.veris.mobile.workspace.AuditLogger
import com.veris.mobile.workspace.WorkspacePaths
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

object LlamaBinaryManager {

    fun checkStatus(context: Context): LlamaInstallStatus {
        val binDir = WorkspacePaths.bin(context)
        val binaryFile = File(binDir, "llama-cli")

        return LlamaInstallStatus(
            isInstalled = binaryFile.exists(),
            binaryPath = binaryFile.absolutePath,
            isExecutable = binaryFile.canExecute()
        )
    }

    suspend fun runTestPrompt(context: Context): LlamaInstallStatus = withContext(Dispatchers.IO) {
        val status = checkStatus(context)
        if (!status.isInstalled) {
            return@withContext status.copy(testOutput = "Binary not found.")
        }

        if (!status.isExecutable) {
            val file = File(status.binaryPath)
            file.setExecutable(true)
        }

        val selectedModel = ModelRegistry.selectedModel(context)
        if (selectedModel == null) {
            return@withContext status.copy(testOutput = "No GGUF model selected.")
        }

        val modelFile = File(selectedModel.absolutePath)
        if (!modelFile.exists()) {
            return@withContext status.copy(testOutput = "Selected model file missing.")
        }

        try {
            val testPrompt = "Say: Veris local model is working."
            AuditLogger.log(context, "llama_test", "Running test prompt...")
            
            val process = ProcessBuilder(
                status.binaryPath,
                "-m", modelFile.absolutePath,
                "-p", testPrompt,
                "-n", "20"
            )
            .redirectErrorStream(true)
            .start()

            val output = process.inputStream.bufferedReader().readText()
            val exitCode = process.waitFor()

            if (exitCode == 0) {
                AuditLogger.log(context, "llama_test_success", output)
                status.copy(canExecuteTest = true, testOutput = output)
            } else {
                AuditLogger.log(context, "llama_test_fail", "Exit Code: ${exitCode}\nOutput: ${output}")
                status.copy(testOutput = "Failed with exit code $exitCode\n$output")
            }
        } catch (e: Exception) {
            AuditLogger.log(context, "llama_test_error", e.message ?: "Unknown error")
            status.copy(testOutput = e.message)
        }
    }
}
