import { MemoryProvider, MemoryRecord } from './MemoryTypes';

export class NativeAndroidMemoryProvider implements MemoryProvider {
    async initialize(): Promise<void> {
        console.log("[NativeAndroidMemoryProvider] Placeholder initialized.");
    }
    async addMemory(record: MemoryRecord): Promise<void> {}
    async updateMemory(id: string, patch: Partial<MemoryRecord>): Promise<void> {}
    async deleteMemory(id: string): Promise<void> {}
    async searchMemory(query: string, filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]> { return []; }
    async listMemories(filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]> { return []; }
    async clearAllMemories(): Promise<void> {}
}
