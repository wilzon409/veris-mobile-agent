import { IProvider, ProviderResponse } from './IProvider';
import { ModelTask } from '../../types';
import { PrivacyGuard, SensitivityLevel } from '../privacyGuard';

export class OpenRouterProvider implements IProvider {
  name = 'OPENROUTER_EXTERNAL';

  async generate(prompt: string, task: ModelTask, confirmPrivacy: boolean = false): Promise<ProviderResponse> {
    const { decision, reason, safeMessage } = PrivacyGuard.evaluatePayload(prompt);
    
    if (decision === SensitivityLevel.BLOCKED) {
      throw new Error(`PRIVACY BLOCK: ${reason}`); // Changed to reason to give details internally
    }

    if (decision === SensitivityLevel.CONFIRM_REQUIRED && !confirmPrivacy) {
      throw new Error(`${safeMessage}: ${reason}. Destination: OpenRouter`);
    }

    const key = sessionStorage.getItem('veris_openrouter_key') || localStorage.getItem('veris_openrouter_key');
    if (!key) {
      throw new Error("OpenRouter API key not set.");
    }

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.href, // Recommended by OpenRouter
          "X-Title": "Veris Phone OS" 
        },
        body: JSON.stringify({
          model: "mistralai/mistral-7b-instruct", // Default/Free model to fallback to
          messages: [
            { role: "system", content: "You are the Veris Core external routing agent." },
            { role: "user", content: prompt }
          ],
          // Keep it brief/fast if we're just demonstrating
        })
      });

      if (!response.ok) {
        // DO NOT LEAK KEY OR PAYLOAD IN LOG/ERROR
        console.error(`[OpenRouterProvider] Fetch failed with status: ${response.status}`);
        throw new Error("Provider returned an error. Details are hidden for privacy.");
      }

      const data = await response.json();
      return {
        text: data?.choices?.[0]?.message?.content || "[No response content]",
        providerName: "OpenRouter"
      };
    } catch (e: any) {
      // MASK ALL ERRORS that could leak keys
      if (e.message && e.message.includes("PRIVACY")) {
        throw e; // Pass through privacy blocks
      }
      if (e.message && e.message.includes("key")) {
         throw new Error("Failed connecting to provider regarding authentication.");
      }
      throw new Error("Provider connection failed.");
    }
  }
}
