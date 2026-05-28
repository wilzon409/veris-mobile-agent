import { IProvider, ProviderResponse } from './IProvider';
import { ModelTask } from '../../types';
import { localLLM } from '../localLLM';
import { PrivacyGuard, SensitivityLevel } from '../privacyGuard';

export class WebLocalProvider implements IProvider {
  name = 'WEB_LOCAL_LLM';

  async generate(prompt: string, task: ModelTask, confirmPrivacy: boolean = false): Promise<ProviderResponse> {
    
    // Privacy checks locally just as a safety net, although since it's local it might not need it,
    // but we can be consistent. Let's just run it for log / consistency.
    const { decision } = PrivacyGuard.evaluatePayload(prompt);
    
    if (decision === SensitivityLevel.BLOCKED) {
        // We could technically allow local execution, but the system is locked down.
        // Or we allow local entirely? The prompt says "blocked from OpenRouter", so maybe local is fine.
        console.log("Local Provider: Private data allowed since processing is local.");
    }

    try {
      const localResult = await localLLM.handleTask(prompt, (msg) => console.log("[WebLLM NPU Loader] " + msg));
      
      let responseText = localResult.text;
      if (localResult.actionType) {
         responseText += `\n\n[Kernel Action Log] Triggered function: ${localResult.actionType}`;
      }

      return {
        text: responseText,
        providerName: "WebLLM Local Engine"
      };
    } catch (e) {
      console.warn("WebLLM offline. Simulating response instead.", e);
      return {
        text: `[WEB_LOCAL_LLM Engine Unavailable] Simulated logical execution for task: ${task}.\n\nThe WebGPU or fallback CPU execution engine was unable to load. Prompt: "${prompt}"`,
        providerName: "WebLocal (Fallback)"
      };
    }
  }
}
