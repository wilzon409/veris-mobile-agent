import { MemoryProvider, MemoryRecord } from './MemoryTypes';

const STORE_KEY = 'veris_memory_v2';
const LOCKED_KEY = 'veris_memory_v2_locked';

export class LocalStorageMemoryProvider implements MemoryProvider {
    async initialize(): Promise<void> {
        if (!localStorage.getItem(STORE_KEY) && !localStorage.getItem(LOCKED_KEY)) {
            localStorage.setItem(STORE_KEY, JSON.stringify([]));
        }
    }

    private getRawData(): MemoryRecord[] {
        const data = localStorage.getItem(STORE_KEY);
        if (data) {
            return JSON.parse(data);
        }
        return [];
    }

    private setRawData(records: MemoryRecord[]): void {
        localStorage.setItem(STORE_KEY, JSON.stringify(records));
    }

    async addMemory(record: MemoryRecord): Promise<void> {
        const data = this.getRawData();
        data.push(record);
        this.setRawData(data);
    }

    async updateMemory(id: string, patch: Partial<MemoryRecord>): Promise<void> {
        const data = this.getRawData();
        const index = data.findIndex(m => m.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...patch, updatedAt: new Date().toISOString() };
            this.setRawData(data);
        }
    }

    async deleteMemory(id: string): Promise<void> {
        const data = this.getRawData();
        this.setRawData(data.filter(m => m.id !== id));
    }

    async searchMemory(query: string, filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]> {
        let memories = await this.listMemories(filters);
        if (!query) return memories;
        const q = query.toLowerCase();
        return memories.filter(m => 
            m.content.toLowerCase().includes(q) || 
            (m.title && m.title.toLowerCase().includes(q)) ||
            m.tags.some(t => t.toLowerCase().includes(q))
        );
    }

    async listMemories(filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]> {
        let data = this.getRawData();
        if (filters) {
            if (filters.type) data = data.filter(m => m.type === filters.type);
            if (filters.sensitivity) data = data.filter(m => m.sensitivity === filters.sensitivity);
            if (filters.source) data = data.filter(m => m.source === filters.source);
            if (filters.encrypted !== undefined) data = data.filter(m => m.encrypted === filters.encrypted);
        }
        return data;
    }

    async clearAllMemories(): Promise<void> {
        localStorage.setItem(STORE_KEY, JSON.stringify([]));
        localStorage.removeItem(LOCKED_KEY);
    }
}
