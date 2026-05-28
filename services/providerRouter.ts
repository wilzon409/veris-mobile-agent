import { IProvider } from './providers/IProvider';
import { PrototypeProvider } from './providers/PrototypeProvider';
import { WebLocalProvider } from './providers/WebLocalProvider';
import { OpenRouterProvider } from './providers/OpenRouterProvider';
import { ModelTask } from '../types';

export enum RuntimeMode {
  PROTOTYPE_SIM = 'PROTOTYPE_SIM',
  WEB_LOCAL_LLM = 'WEB_LOCAL_LLM',
  OPENROUTER_EXTERNAL = 'OPENROUTER_EXTERNAL',
  ANDROID_NATIVE_PLACEHOLDER = 'ANDROID_NATIVE_PLACEHOLDER'
}

export class ProviderRouter {
  static getProvider(mode: RuntimeMode): IProvider {
    switch (mode) {
      case RuntimeMode.OPENROUTER_EXTERNAL:
        return new OpenRouterProvider();
      case RuntimeMode.WEB_LOCAL_LLM:
        return new WebLocalProvider();
      case RuntimeMode.PROTOTYPE_SIM:
      default:
        return new PrototypeProvider();
    }
  }

  static async route(prompt: string, task: ModelTask, mode: RuntimeMode, confirmPrivacy: boolean = false) {
    const provider = this.getProvider(mode);
    return provider.generate(prompt, task, confirmPrivacy);
  }
}
