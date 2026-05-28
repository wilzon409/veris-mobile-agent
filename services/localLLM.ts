import { CreateMLCEngine, MLCEngine, ChatCompletionMessageParam, ChatCompletionTool } from "@mlc-ai/web-llm";
import { mobileActions, ActionType } from "./mobileActions";

export class LocalLLMService {
  private engine: MLCEngine | null = null;
  private isInit = false;
  
  public async ensureEngine(progressCallback: (msg: string) => void): Promise<MLCEngine> {
    if (this.engine) return this.engine;
    if (this.isInit) throw new Error("Currently initializing WebLLM, wait...");
    this.isInit = true;
    
    // Choose a very lightweight model for the browser app
    const selectedModel = "Llama-3.2-1B-Instruct-q4f16_1-MLC";
    
    try {
      this.engine = await CreateMLCEngine(
        selectedModel,
        { 
          initProgressCallback: (progress) => {
            progressCallback(progress.text);
          }
        }
      );
      this.isInit = false;
      return this.engine;
    } catch (e) {
      this.isInit = false;
      throw e;
    }
  }

  // Generate with tools 
  public async handleTask(prompt: string, progressCallback: (msg: string) => void): Promise<{ text: string, data?: any, actionType?: string }> {
    const engine = await this.ensureEngine(progressCallback);
    
    const tools: ChatCompletionTool[] = [
      {
        type: "function",
        function: {
          name: "flashlight_on",
          description: "Turns the device flashlight on",
        }
      },
      {
        type: "function",
        function: {
          name: "flashlight_off",
          description: "Turns the device flashlight off",
        }
      },
      {
        type: "function",
        function: {
          name: "open_wifi_settings",
          description: "Opens the device WiFi settings",
        }
      },
      {
        type: "function",
        function: {
          name: "create_contact",
          description: "Creates a new contact in the address book",
          parameters: {
            type: "object",
            properties: {
              firstName: { type: "string" },
              lastName: { type: "string" },
              phoneNumber: { type: "string" },
            },
            required: ["firstName", "lastName", "phoneNumber"]
          }
        }
      }
    ];

    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: "You are the Veris local OS kernel. You run fully locally. Use tools if the user asks for hardware actions. Otherwise respond helpfully and concisely." },
      { role: "user", content: prompt }
    ];

    const reply = await engine.chat.completions.create({
      messages,
      tools,
      temperature: 0.1,
    });

    const choice = reply.choices[0];
    const message = choice.message;

    if (message.tool_calls && message.tool_calls.length > 0) {
      const call = message.tool_calls[0];
      const fnName = call.function.name;
      let args = {};
      try { args = JSON.parse(call.function.arguments || "{}"); } catch(e) {}
      
      let actionType: ActionType | null = null;
      if (fnName === "flashlight_on") actionType = ActionType.ACTION_FLASHLIGHT_ON;
      if (fnName === "flashlight_off") actionType = ActionType.ACTION_FLASHLIGHT_OFF;
      if (fnName === "open_wifi_settings") actionType = ActionType.ACTION_OPEN_WIFI_SETTINGS;
      if (fnName === "create_contact") actionType = ActionType.ACTION_CREATE_CONTACT;

      if (actionType) {
        const result = await mobileActions.execute(actionType, args);
        return { text: result.message, actionType: actionType, data: result.data };
      }
    }

    return { text: message.content || "I've processed your request locally." };
  }
}

export const localLLM = new LocalLLMService();
