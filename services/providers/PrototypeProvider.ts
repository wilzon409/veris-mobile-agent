import { IProvider, ProviderResponse } from './IProvider';
import { ModelTask } from '../../types';

export class PrototypeProvider implements IProvider {
  name = 'PROTOTYPE_SIM';

  async generate(prompt: string, task: ModelTask, confirmPrivacy: boolean = false): Promise<ProviderResponse> {
    const p = prompt.toLowerCase();
    let text = "";
    let thought: string | undefined = undefined;

    if (task === ModelTask.THINKING) {
        thought = `Analyzing constraints... Evaluating local NPU simulated execution... Generating dummy thought blocks...`;
        text = `Simulated reasoning complete. Output generated securely via Prototype Simulator.`;
    } else if (task === ModelTask.CODE) {
        text = `\`\`\`typescript\n// Local simulated code execution\nconsole.log("Hello from simulated hardware!");\n\`\`\`\nI have generated the local code securely via Prototype Sim.`;
    } else if (p.includes("draw") || p.includes("image")) {
        text = `[Local Vision Simulation] Synthesizing structural schematic image securely.`;
    } else {
        text = `I received your intent: "${prompt}". Handled securely in the local prototype simulator.`;
    }

    return {
      text,
      thought,
      providerName: "Local Prototype Simulator"
    };
  }
}
