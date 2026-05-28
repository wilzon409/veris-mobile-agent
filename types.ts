
export enum ModelTask {
  REASONING = 'reasoning',
  CHAT = 'chat',
  VISION = 'vision',
  VOICE = 'voice',
  IMAGE_GEN = 'image_gen',
  VIDEO_GEN = 'video_gen',
  SEARCH = 'search',
  CODE = 'code',
  THINKING = 'thinking',
  AGENT_ACTION = 'agent_action',
  OPENBRAIN_RECALL = 'openbrain_recall',
  TRAINING_INJECTION = 'training_injection',
  SYSTEM_HEAL = 'system_heal',
  AUTONOMOUS_SYNTHESIS = 'autonomous_synthesis',
  HEURISTIC_SHARE = 'heuristic_share',
  REAL_WORLD_TEST = 'real_world_test',
  HARDWARE_SYNC = 'hardware_sync',
  DIAGNOSTIC = 'diagnostic'
}

export interface OptimizationLoop {
  id: string;
  iteration: number;
  delta: number;
  improvements: string[];
  status: 'running' | 'completed' | 'queued';
}

export interface HeuristicChunk {
  id: string;
  sourceAgent: string;
  data: string;
  efficiencyGain: number;
}

export interface CognitionEvent {
  id: string;
  timestamp: string;
  event: string;
  status: 'info' | 'success' | 'warning' | 'error';
}

export interface AgentMetric {
  name: string;
  value: number;
  history: number[];
}

export interface WebSource {
  title: string;
  uri: string;
}

export interface WebSearchResult {
  text?: string;
  sources: WebSource[];
}

export interface WebProvider {
  id: string;
  name: string;
  description: string;
  requiresNet: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  type?: 'text' | 'image' | 'video' | 'audio' | 'code';
  metadata?: {
    model?: string;
    task?: ModelTask;
    thought?: string;
    sources?: WebSource[];
    provider?: string;
    type?: string;
    data?: any;
  };
  timestamp: number;
}

export interface MemoryEntry {
  id: string;
  fact: string;
  category: string;
  confidence: number;
  timestamp: number;
  isLearned: boolean;
  reconstructionId?: string;
  neuralPath?: string;
}

export interface HFModel {
  id: string;
  name: string;
  repo: string;
  size: string;
  downloads: string;
  isDownloaded: boolean;
  isMappedToNPU: boolean;
  isMappedToGPU?: boolean;
  isProvisioning?: boolean;
  provisioningProgress?: number;
  isEjecting?: boolean;
  operationStatus?: 'success' | 'error' | null;
  quantization: string;
  format: 'GGUF' | 'EXL2' | 'FP16' | 'BIN';
  downloadProgress?: number;
  agentCapabilities?: string[];
  source: 'local' | 'openrouter';
  isFree?: boolean;
}
