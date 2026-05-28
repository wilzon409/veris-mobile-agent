import { MemoryProvider, MemoryRecord, MemoryType, DEFAULT_MEMORY_LIMITS, MemoryStats } from './MemoryTypes';
import { LocalStorageMemoryProvider } from './LocalStorageMemoryProvider';
import { SyncService } from '../sync';

const generateShortHash = async (text: string): Promise<string> => {
    try {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
    } catch {
        // Fallback for environments lacking crypto.subtle
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            const char = text.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    }
};

export class VerisMemoryService {
    private provider: MemoryProvider;
    private dedupCount: number = 0;

    constructor() {
        this.provider = new LocalStorageMemoryProvider();
        this.provider.initialize();
        this.dedupCount = Number(localStorage.getItem('veris_memory_dedup_count')) || 0;
    }

    private incrementDedup() {
        this.dedupCount++;
        localStorage.setItem('veris_memory_dedup_count', this.dedupCount.toString());
    }

    private validateRecord(record: MemoryRecord): void {
        if (!record.content || typeof record.content !== 'string') {
            throw new Error("Memory validation failed: Content is required and must be a string.");
        }
        if (record.content.length > 1024 * 1024) {
            throw new Error("Memory validation failed: Content exceeds 1MB max size.");
        }
        if (!Object.values(MemoryType).includes(record.type)) {
            throw new Error(`Memory validation failed: Invalid MemoryType ${record.type}.`);
        }
        const validSensitivities = ['public', 'private', 'sensitive', 'blocked_external'];
        if (!validSensitivities.includes(record.sensitivity)) {
            throw new Error(`Memory validation failed: Invalid sensitivity ${record.sensitivity}.`);
        }
        const validSources = ['chat', 'user', 'provider', 'system', 'phoneops', 'import'];
        if (!validSources.includes(record.source)) {
            throw new Error(`Memory validation failed: Invalid source ${record.source}.`);
        }
        if (!record.createdAt) {
            record.createdAt = new Date().toISOString();
        }
    }

    async addMemory(record: MemoryRecord): Promise<void> {
        this.validateRecord(record);
        
        // Auto-tagging helpers
        if (!record.tags) record.tags = [];
        if (record.source === 'provider' && !record.tags.includes('PROVIDER_GEN')) record.tags.push('PROVIDER_GEN');
        
        record.contentHash = await generateShortHash(record.content);
        
        // Deduplication Check
        const existing = await this.provider.listMemories({ type: record.type });
        const duplicate = existing.find(m => m.contentHash === record.contentHash && m.source === record.source);
        if (duplicate) {
            this.incrementDedup();
            // Merge metadata/update time instead of inserting
            await this.provider.updateMemory(duplicate.id, { 
                updatedAt: new Date().toISOString(),
                metadata: { ...duplicate.metadata, ...record.metadata }
            });
            return;
        }

        await this.provider.addMemory(record);
        await this.pruneMemories();
    }

    async updateMemory(id: string, patch: Partial<MemoryRecord>): Promise<void> {
        if (patch.content) {
            patch.contentHash = await generateShortHash(patch.content);
        }
        await this.provider.updateMemory(id, patch);
    }

    async deleteMemory(id: string): Promise<void> {
        await this.provider.deleteMemory(id);
    }

    async searchMemory(query: string, filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]> {
        const results = await this.provider.searchMemory(query, filters);
        
        // Lightweight search scoring
        const q = query.toLowerCase();
        const scored = results.map(r => {
            let score = 0;
            if (r.title && r.title.toLowerCase().includes(q)) score += 10;
            if (r.tags.some(t => t.toLowerCase().includes(q))) score += 5;
            if (r.content.toLowerCase().includes(q)) score += 1;
            
            // Recent item boost (within last day)
            const ageMs = Date.now() - new Date(r.createdAt).getTime();
            if (ageMs < 86400000) score += 2;
            
            return { record: r, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return scored.map(s => s.record);
    }

    async listMemories(filters?: Partial<MemoryRecord>): Promise<MemoryRecord[]> {
        return this.provider.listMemories(filters);
    }

    async clearAllMemories(): Promise<void> {
        await this.provider.clearAllMemories();
    }
    
    // Pruning
    private async pruneMemories(): Promise<void> {
        let all = await this.provider.listMemories();
        let deletedIds = new Set<string>();

        const sysEvents = all.filter(m => m.type === MemoryType.SYSTEM_EVENT).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        if (sysEvents.length > DEFAULT_MEMORY_LIMITS.maxSystemEvents) {
            const toRemove = sysEvents.slice(0, sysEvents.length - DEFAULT_MEMORY_LIMITS.maxSystemEvents);
            toRemove.forEach(m => deletedIds.add(m.id));
        }

        const provEvents = all.filter(m => m.type === MemoryType.PROVIDER_EVENT).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        if (provEvents.length > DEFAULT_MEMORY_LIMITS.maxProviderEvents) {
            const toRemove = provEvents.slice(0, provEvents.length - DEFAULT_MEMORY_LIMITS.maxProviderEvents);
            toRemove.forEach(m => deletedIds.add(m.id));
        }

        all = all.filter(m => !deletedIds.has(m.id));
        if (all.length > DEFAULT_MEMORY_LIMITS.maxTotal) {
            // Only prune public/system events when pushing global limits. Do NOT silently prune private/sensitive.
            const pruneCandidates = all.filter(m => m.sensitivity === 'public' || m.type === MemoryType.SYSTEM_EVENT || m.type === MemoryType.PROVIDER_EVENT)
                                     .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            
            const overrun = all.length - DEFAULT_MEMORY_LIMITS.maxTotal;
            const toRemove = pruneCandidates.slice(0, overrun);
            toRemove.forEach(m => deletedIds.add(m.id));
        }

        for (const id of Array.from(deletedIds)) {
            await this.provider.deleteMemory(id);
        }
    }

    async runMigrationIfNecessary(): Promise<void> {
        const oldRaw = localStorage.getItem('veris_memory');
        if (oldRaw) {
            try {
                const oldMemories = JSON.parse(oldRaw);
                if (Array.isArray(oldMemories)) {
                    for (const m of oldMemories) {
                        try {
                            const newRecord: MemoryRecord = {
                                id: m.id || crypto.randomUUID(),
                                type: m.type as MemoryType || this.mapOldCategoryToType(m.category),
                                title: m.category || 'Migrated Fact',
                                content: m.fact || m.content || JSON.stringify(m),
                                tags: m.category ? [m.category] : [],
                                sensitivity: m.sensitivity || 'private',
                                source: m.source || 'import',
                                createdAt: new Date(m.timestamp || Date.now()).toISOString(),
                                updatedAt: new Date().toISOString(),
                                encrypted: !!m.encrypted,
                                metadata: { migratedFrom: 'veris_memory_v1', original: m }
                            };
                            await this.addMemory(newRecord); // Auto valid & dedup & pruned
                        } catch(e) {
                            console.error("Migration failed for record", m, e);
                        }
                    }
                    console.log("[VerisMemoryService] Migration complete.");
                }
                localStorage.setItem('veris_memory_v1_backup', oldRaw);
                localStorage.removeItem('veris_memory');
            } catch (e) {
                console.error("[VerisMemoryService] Failed to parse old veris_memory during migration", e);
            }
        }
    }

    private mapOldCategoryToType(category: string): MemoryType {
        if (!category) return MemoryType.USER_FACT;
        const c = category.toLowerCase();
        if (c.includes('chat') || c.includes('message')) return MemoryType.CHAT_MESSAGE;
        if (c.includes('sys') || c.includes('event')) return MemoryType.SYSTEM_EVENT;
        return MemoryType.USER_FACT;
    }

    // Vault Lock
    async lockVault(passphraseText: string): Promise<void> {
        const rawString = JSON.stringify(await this.listMemories());
        const encrypted = await SyncService.encryptData(rawString, passphraseText);
        
        localStorage.setItem('veris_memory_v2_locked', JSON.stringify({
            ciphertext: encrypted,
            timestamp: Date.now(),
            version: 2,
            app: "Veris Phone OS"
        }));
        
        await this.clearAllMemories();
    }

    async unlockVault(passphraseText: string): Promise<boolean> {
        const lockedRaw = localStorage.getItem('veris_memory_v2_locked');
        if (!lockedRaw) return false;

        try {
            const parsed = JSON.parse(lockedRaw);
            if (parsed.app !== "Veris Phone OS") {
                console.warn("Vault integrity check failed: Unknown app source.");
                return false;
            }
            const decrypted = await SyncService.decryptData(parsed.ciphertext, passphraseText);
            const memories: MemoryRecord[] = JSON.parse(decrypted);

            if (!Array.isArray(memories)) {
                throw new Error("Corrupted vault payload.");
            }

            await this.clearAllMemories();
            for (const m of memories) {
                await this.addMemory(m);
            }
            localStorage.removeItem('veris_memory_v2_locked');
            return true;
        } catch (e) {
            console.error("Decryption failed or data corrupted", e);
            return false;
        }
    }

    isVaultLocked(): boolean {
        return !!localStorage.getItem('veris_memory_v2_locked');
    }

    async exportMemories(): Promise<string> {
        const memories = await this.listMemories();
        // Scrub keys
        const safeMemories = memories.map(m => {
            const scrubbed = { ...m };
            if (scrubbed.content.match(/sk-[a-zA-Z0-9]{20,}/)) {
                scrubbed.content = scrubbed.content.replace(/sk-[a-zA-Z0-9]{20,}/g, '[REDACTED_API_KEY]');
            }
            return scrubbed;
        });

        localStorage.setItem('veris_memory_last_export', new Date().toISOString());
        return JSON.stringify(safeMemories, null, 2);
    }

    async importMemories(jsonString: string): Promise<void> {
        try {
            const parsed = JSON.parse(jsonString);
            if (!Array.isArray(parsed)) throw new Error("Invalid import format: Must be an array.");

            let importedCount = 0;
            for (const item of parsed) {
                try {
                    const record = item as MemoryRecord;
                    record.source = 'import';
                    record.metadata = { ...record.metadata, importedAt: new Date().toISOString() };
                    this.validateRecord(record);
                    await this.addMemory(record);
                    importedCount++;
                } catch (e) {
                    console.warn("Skipping invalid imported record:", item, e);
                }
            }
            localStorage.setItem('veris_memory_last_import', new Date().toISOString());
            console.log(`Successfully imported ${importedCount} records.`);
        } catch (e) {
            console.error("Import failed:", e);
            throw e;
        }
    }

    async getDiagnostics(): Promise<MemoryStats> {
        const all = await this.listMemories();
        const encrypted = all.filter(m => m.encrypted).length;
        const providerEvents = all.filter(m => m.type === MemoryType.PROVIDER_EVENT).length;
        const systemEvents = all.filter(m => m.type === MemoryType.SYSTEM_EVENT).length;
        
        let storageMb = 0;
        try {
            const raw = localStorage.getItem('veris_memory_v2');
            if (raw) {
                storageMb = new Blob([raw]).size / (1024 * 1024);
            }
        } catch { }

        let vaultStatus: "unlocked" | "locked" | "corrupt" = "unlocked";
        const lockedRaw = localStorage.getItem('veris_memory_v2_locked');
        if (lockedRaw) {
            try {
                const parsed = JSON.parse(lockedRaw);
                if (parsed.app === "Veris Phone OS" && parsed.ciphertext) {
                    vaultStatus = "locked";
                } else {
                    vaultStatus = "corrupt";
                }
            } catch {
                vaultStatus = "corrupt";
            }
        }

        return {
            total: all.length,
            encrypted,
            providerEvents,
            systemEvents,
            storageMb: parseFloat(storageMb.toFixed(2)),
            duplicatePrevented: this.dedupCount,
            lastExport: localStorage.getItem('veris_memory_last_export') || undefined,
            lastImport: localStorage.getItem('veris_memory_last_import') || undefined,
            vaultStatus
        };
    }
}

export const memoryService = new VerisMemoryService();
