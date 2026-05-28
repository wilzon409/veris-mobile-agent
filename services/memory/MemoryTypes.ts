export enum MemoryType {
  CHAT_MESSAGE = 'CHAT_MESSAGE',
  USER_FACT = 'USER_FACT',
  TASK_SUMMARY = 'TASK_SUMMARY',
  SCREEN_SUMMARY = 'SCREEN_SUMMARY',
  PROCEDURE = 'PROCEDURE',
  DOCUMENT_NOTE = 'DOCUMENT_NOTE',
  PROVIDER_EVENT = 'PROVIDER_EVENT',
  PRIVACY_EVENT = 'PRIVACY_EVENT',
  SYSTEM_EVENT = 'SYSTEM_EVENT'
}

export type MemorySensitivity = 'public' | 'private' | 'sensitive' | 'blocked_external';

export type MemorySource = 'chat' | 'user' | 'provider' | 'system' | 'phoneops' | 'import';

export interface MemoryRecord {
  id: string;
  type: MemoryType;
  title?: string;
  content: string;
  tags: string[];
  sensitivity: MemorySensitivity;
  source: MemorySource;
  createdAt: string;
  updatedAt: string;
  encrypted: boolean;
  contentHash?: string;
  metadata?: Record<string, unknown>;
}

export interface MemoryLimits {
  maxTotal: number;
  maxSystemEvents: number;
  maxProviderEvents: number;
}

export const DEFAULT_MEMORY_LIMITS: MemoryLimits = {
  maxTotal: 5000,
  maxSystemEvents: 1000,
  maxProviderEvents: 1000
};

export interface MemoryStats {
  total: number;
  encrypted: number;
  providerEvents: number;
  systemEvents: number;
  storageMb: number;
  duplicatePrevented: number;
  lastExport?: string;
  lastImport?: string;
  vaultStatus: "unlocked" | "locked" | "corrupt";
}

export interface MemoryProvider {
  initialize(): Promise<void>;
  addMemory(record: MemoryRecord): Promise<void>;
  updateMemory(id: string, patch: Partial<MemoryRecord>): Promise<void>;
  deleteMemory(id: string): Promise<void>;
  searchMemory(query: string, filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]>;
  listMemories(filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]>;
  clearAllMemories(): Promise<void>;
  exportData?(): Promise<string>;
  importData?(data: string): Promise<void>;
}
