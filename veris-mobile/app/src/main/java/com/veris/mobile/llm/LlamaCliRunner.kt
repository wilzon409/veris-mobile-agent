package com.veris.mobile.llm

import android.content.Context
import com.veris.mobile.workspace.AuditLogger
import com.veris.mobile.workspace.WorkspacePaths
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

class LlamaCliRunner(
    private val context: Context
) : LocalLlmEngine {

    override suspend fun generate(
        prompt: String,
        model: ModelInfo,
        options: GenerateOptions
    ): LlmResult = withContext(Dispatchers.IO) {

        val llamaCli = File(WorkspacePaths.bin(context), "llama-cli")

        if (!llamaCli.exists()) {
            val message = """
                Local llama runner not installed.
                
                Expected file:
                ${llamaCli.absolutePath}
                
                Add llama-cli later, or wire JNI llama.cpp.
            """.trimIndent()

            AuditLogger.log(context, "llm_error", message)

            return@withContext LlmResult.fail(message)
        }

        if (!llamaCli.canExecute()) {
            llamaCli.setExecutable(true)
        }

        val modelFile = File(model.absolutePath)

        if (!modelFile.exists()) {
            val message = "Selected model file does not exist: ${model.absolutePath}"
            AuditLogger.log(context, "llm_error", message)
            return@withContext LlmResult.fail(message)
        }

        try {
            AuditLogger.log(
                context = context,
                type = "llm_generate_start",
                message = "Running model=${model.name}, promptChars=${prompt.length}"
            )

            val process = ProcessBuilder(
                llamaCli.absolutePath,
                "-m", model.absolutePath,
                "-p", prompt,
                "-n", options.maxTokens.toString(),
                "-t", options.threads.toString(),
                "--temp", options.temperature.toString(),
                "--top-p", options.topP.toString()
            )
                .redirectErrorStream(true)
                .start()

            val output = process.inputStream.bufferedReader().readText()
            val exitCode = process.waitFor()

            return@withContext if (exitCode == 0) {
                AuditLogger.log(
                    context = context,
                    type = "llm_generate_success",
                    message = "Generated response chars=${output.length}"
                )

                LlmResult.ok(output.trim())
            } else {
                val message = "llama-cli failed with exitCode=$exitCode\n$output"

                AuditLogger.log(context, "llm_error", message)

                LlmResult.fail(message)
            }

        } catch (e: Exception) {
            val message = "Local LLM execution failed: ${e.message}"

            AuditLogger.log(context, "llm_exception", message)

            return@withContext LlmResult.fail(message)
        }
    }
}
