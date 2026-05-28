# Local Model Backend Plan

## Supported Backends
Veris aims to be backend agnostic, prioritizing on-device processing to ensure low latency and high privacy.

### Planned Integrations
1. **Google AI Edge / LiteRT-LM**
   - Ideal for Gemma and small reasoning models optimized for Android platforms (NPU edge routing where possible).
2. **ONNX Runtime Mobile**
   - Fallback structure for portable small LLMs in specific quantizations.
3. **Llama.cpp Android Bindings**
   - Support for custom GGUF model files loaded directly onto user's device.
4. **Remote API Optional Fallback**
   - If a prompt exceeds the capacity of the local reasoning engine, the prompt is safely optionally routed to an external API (like Gemini), requiring a transparent user opt-in.

## Model Registry
The system will maintain a local ModelRegistry.
- Small Function Calling Model (~2B)
- Small Summarizer Model (embedded)
- Core Reasoning Model (~4-7B if supported by hardware constraints)

## Inference Session Management
Inference instances will be dynamically provisioned and unloaded from memory to respect Android's process limits. `LocalModelManager` will track system RAM and dynamically swap models if required.
