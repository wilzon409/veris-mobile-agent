import { ModelTask } from '../../types';

export interface ProviderResponse {
  text: string;
  sources?: any[];
  thought?: string;
  providerName?: string;
}

export interface IProvider {
  name: string;
  generate(prompt: string, task: ModelTask, confirmPrivacy?: boolean): Promise<ProviderResponse>;
}
