package com.veris.mobile.llm

interface LocalLlmEngine {

    suspend fun generate(
        prompt: String,
        model: ModelInfo,
        options: GenerateOptions = GenerateOptions()
    ): LlmResult
}

data class GenerateOptions(
    val maxTokens: Int = 256,
    val threads: Int = 6,
    val temperature: Float = 0.7f,
    val topP: Float = 0.9f
)

data class LlmResult(
    val success: Boolean,
    val output: String,
    val error: String? = null
) {
    companion object {
        fun ok(output: String): LlmResult =
            LlmResult(success = true, output = output)

        fun fail(message: String): LlmResult =
            LlmResult(success = false, output = "", error = message)
    }
}
