package com.veris.mobile.llm

import android.content.Context
import com.veris.mobile.workspace.AuditLogger

class LocalLlmManager(
    private val context: Context
) {

    private val engine: LocalLlmEngine = LlamaCliRunner(context)

    suspend fun generate(prompt: String): LlmResult {
        val selected = ModelRegistry.selectedModel(context)

        if (selected == null) {
            return LlmResult.fail("No local model selected.")
        }

        AuditLogger.log(
            context = context,
            type = "chat_prompt",
            message = "Prompt sent to local model: ${prompt.take(500)}"
        )

        val result = engine.generate(
            prompt = prompt,
            model = selected
        )

        if (result.success) {
            AuditLogger.log(
                context = context,
                type = "chat_response",
                message = result.output.take(1000)
            )
        }

        return result
    }
}
