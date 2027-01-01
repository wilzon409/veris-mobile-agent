import type { HFModel } from '../types';

export const MODEL_REGISTRY_STORAGE_KEY = 'veris_registry';

export const DEVELOPMENT_GROWTH_MODEL_IDS = [
  'dev-memory-1',
  'dev-memory-2',
  'dev-memory-3',
  'dev-memory-4',
] as const;

export const createInitialModelCatalog = (): HFModel[] => [
  { id: '1', name: 'Qwen 2.5 7B Instruct', repo: 'Qwen/Qwen2.5-7B-Instruct-GGUF', size: '5.2 GB', downloads: '1.2M', isDownloaded: true, isMappedToNPU: true, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['code', 'logic'], source: 'local' },
  { id: '2', name: 'DeepSeek R1 Distill', repo: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-7B', size: '4.8 GB', downloads: '800k', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['reasoning'], source: 'local' },
  { id: '3', name: 'Gemma 2 9B IT', repo: 'google/gemma-2-9b-it-GGUF', size: '6.4 GB', downloads: '3.1M', isDownloaded: true, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['general', 'communication'], source: 'local' },
  { id: '4', name: 'Phi-4 Mini', repo: 'microsoft/phi-4-mini-gguf', size: '0.9 GB', downloads: '400k', isDownloaded: true, isMappedToNPU: true, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['math'], source: 'local' },
  { id: 'or-1', name: 'Mistral 7B v0.3 (Free)', repo: 'mistralai/mistral-7b-instruct', size: 'Cloud', downloads: '10M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['general', 'swarm'], source: 'openrouter', isFree: true },
  { id: 'or-2', name: 'Llama 3.2 11B (Free)', repo: 'meta-llama/llama-3.2-11b-vision-instruct', size: 'Cloud', downloads: '25M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['vision', 'swarm'], source: 'openrouter', isFree: true },
  { id: 'or-3', name: 'Gemma 2 9B (Free)', repo: 'google/gemma-2-9b-it', size: 'Cloud', downloads: '15M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['logic', 'swarm'], source: 'openrouter', isFree: true },
  { id: 'or-4', name: 'Qwen 2.5 72B (Free)', repo: 'qwen/qwen-2.5-72b-instruct', size: 'Cloud', downloads: '8M+', isDownloaded: true, isMappedToNPU: false, quantization: 'BF16', format: 'EXL2', agentCapabilities: ['code', 'swarm'], source: 'openrouter', isFree: true },
  { id: 'or-5', name: 'Hermes 3 Llama 3.1 (Free)', repo: 'nousresearch/hermes-3-llama-3.1-405b', size: 'Cloud', downloads: '2M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['roleplay', 'swarm'], source: 'openrouter', isFree: true },
  { id: '6', name: 'Gemma 2 27B IT', repo: 'google/gemma-2-27b-it-GGUF', size: '16.2 GB', downloads: '1.2M', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['expert', 'agent_planning'], source: 'local' },
  { id: 'dev-memory-1', name: 'Dolphin 2.9.4 Llama 3.1 8B', repo: 'cognitivecomputations/dolphin-2.9.4-llama3.1-8b', size: '4.9 GB', downloads: '1M+', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['code', 'agent_tools', 'llm_memory', 'quality'], source: 'local', isFree: true },
  { id: 'dev-memory-2', name: 'Nous Hermes 2 Mixtral 8x7B DPO', repo: 'NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO', size: '26.4 GB', downloads: '2M+', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['agent_tools', 'growth', 'llm_memory', 'research'], source: 'local', isFree: true },
  { id: 'dev-memory-3', name: 'OpenChat 3.5 0106', repo: 'openchat/openchat-3.5-0106', size: '4.1 GB', downloads: '1.8M', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['communication', 'quality', 'llm_memory', 'team_ops'], source: 'local', isFree: true },
  { id: 'dev-memory-4', name: 'Yi Coder 9B Chat', repo: '01-ai/Yi-Coder-9B-Chat', size: '5.8 GB', downloads: '600k', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['code', 'agent_tools', 'llm_memory', 'sustainable_quality'], source: 'local', isFree: true },
];

export const getDevelopmentGrowthModels = (models: HFModel[]): HFModel[] =>
  models.filter(model => DEVELOPMENT_GROWTH_MODEL_IDS.includes(model.id as typeof DEVELOPMENT_GROWTH_MODEL_IDS[number]));

export const mergeModelCatalog = (existingModels: HFModel[]): HFModel[] => {
  const seenIds = new Set<string>();
  const preservedModels = existingModels.filter(model => {
    if (seenIds.has(model.id)) return false;
    seenIds.add(model.id);
    return true;
  });
  const missingSeedModels = createInitialModelCatalog().filter(model => !seenIds.has(model.id));

  return [...preservedModels, ...missingSeedModels];
};
