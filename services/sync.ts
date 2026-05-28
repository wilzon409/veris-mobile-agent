
import { CryptoService } from './crypto';
import { memoryService } from './memory/VerisMemoryService';

export interface SyncStatus {
  lastSync: number;
  status: 'synced' | 'pending' | 'offline' | 'error' | 'disabled' | 'exported' | 'imported';
  pendingChanges: number;
}

export interface VerisSyncProvider {
  sync(allowNet: boolean, payload?: any): Promise<SyncStatus>;
  getStatus(): SyncStatus;
}

export class DisabledSyncProvider implements VerisSyncProvider {
  async sync(allowNet: boolean): Promise<SyncStatus> {
    return {
      lastSync: Date.now(),
      status: 'disabled',
      pendingChanges: 0
    };
  }

  getStatus(): SyncStatus {
    return {
      lastSync: Date.now(),
      status: 'disabled',
      pendingChanges: 0
    };
  }
}

export class LocalFileSyncProvider implements VerisSyncProvider {
  // Uses LocalExportService internally or implements similar logic
  async sync(allowNet: boolean, payload?: any): Promise<SyncStatus> {
    if (payload?.importData) {
      await LocalExportService.importVault(payload.importData, payload.pin);
      return { lastSync: Date.now(), status: 'imported', pendingChanges: 0 };
    } else if (payload?.pin) {
      await LocalExportService.exportVault(payload.pin);
      return { lastSync: Date.now(), status: 'exported', pendingChanges: 0 };
    }
    throw new Error("PIN required for local file export/import");
  }

  getStatus(): SyncStatus {
    return { lastSync: Date.now(), status: 'synced', pendingChanges: 0 };
  }
}

export class FutureUserApprovedCloudProvider implements VerisSyncProvider {
  async sync(allowNet: boolean): Promise<SyncStatus> {
    throw new Error("Not implemented. Pending user approval and audit.");
  }

  getStatus(): SyncStatus {
    return { lastSync: Date.now(), status: 'offline', pendingChanges: 0 };
  }
}

export class LocalExportService {
  static async exportVault(pin: string): Promise<void> {
    const memories = await memoryService.exportMemories();
    
    const salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    const key = await CryptoService.deriveKey(pin, salt);
    
    const { ciphertext, iv } = await CryptoService.encrypt(memories, key);
    
    const metadata = {
      version: 2,
      algorithm: "AES-GCM",
      kdf: "PBKDF2-SHA256",
      iterations: 100000,
      salt: CryptoService.arrayBufferToBase64(salt),
      iv: iv,
      ciphertext: ciphertext,
      createdAt: new Date().toISOString(),
      app: "Veris Phone OS"
    };
    
    const payload = JSON.stringify(metadata, null, 2);
    
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veris_vault_backup_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  static async importVault(payloadJson: string, pin: string): Promise<void> {
    const lockedData = JSON.parse(payloadJson);
    
    if (lockedData.app !== "Veris Phone OS") {
      throw new Error("Unsupported backup format");
    }

    const salt = CryptoService.base64ToArrayBuffer(lockedData.salt);
    const key = await CryptoService.deriveKey(pin, salt);
    const decrypted = await CryptoService.decrypt(lockedData.ciphertext, lockedData.iv, key);
    
    await memoryService.importMemories(decrypted);
  }
}

// Keep a default export compatible with old SyncService usage if needed.
export class SyncService {
  private static provider: VerisSyncProvider = new LocalFileSyncProvider();
  
  static getStatus(): SyncStatus {
    return this.provider.getStatus();
  }

  static async performSync(allowNet: boolean, payload?: any): Promise<SyncStatus> {
    return this.provider.sync(allowNet, payload);
  }

  static async encryptData(data: string, pin: string): Promise<string> {
    const salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    const key = await CryptoService.deriveKey(pin, salt);
    const { ciphertext, iv } = await CryptoService.encrypt(data, key);
    
    return JSON.stringify({
      salt: CryptoService.arrayBufferToBase64(salt),
      iv,
      ciphertext
    });
  }

  static async decryptData(encryptedJson: string, pin: string): Promise<string> {
    const parsed = JSON.parse(encryptedJson);
    const salt = CryptoService.base64ToArrayBuffer(parsed.salt);
    const key = await CryptoService.deriveKey(pin, salt);
    return CryptoService.decrypt(parsed.ciphertext, parsed.iv, key);
  }
}
