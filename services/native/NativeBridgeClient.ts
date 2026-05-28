import { INativeBridge, NativeCapabilities, DeviceProfile, StorageStatus, ModelRuntimeStatus, NativeCommand, NativeResponse, NativeBridgeStats } from './NativeBridgeTypes';
import { NativeBridgeMock } from './NativeBridgeMock';

declare global {
  interface Window {
    AndroidBridge?: {
      postMessage: (message: string) => void;
    };
    VerisNativeBridge?: {
      receiveResponse: (responseJson: string) => void;
    };
  }
}

interface PendingRequest {
    resolve: (value: NativeResponse) => void;
    reject: (reason?: any) => void;
    timer: number;
}

export class NativeBridgeClient implements INativeBridge {
    private mock = new NativeBridgeMock();
    private pendingRequests = new Map<string, PendingRequest>();
    
    private stats: NativeBridgeStats = {
        mode: this.isNativeBridgeAvailable() ? "ACTIVE" : "WEB_PROTOTYPE",
        lastCheck: null,
        lastError: null,
        pendingCount: 0,
        timeoutCount: 0
    };

    constructor() {
        if (typeof window !== 'undefined') {
            window.VerisNativeBridge = {
                receiveResponse: this.receiveResponse.bind(this)
            };
        }
    }

    isNativeBridgeAvailable(): boolean {
        return typeof window !== 'undefined' && !!window.AndroidBridge;
    }

    getStats(): NativeBridgeStats {
        this.stats.pendingCount = this.pendingRequests.size;
        this.stats.mode = this.isNativeBridgeAvailable() ? "ACTIVE" : "WEB_PROTOTYPE";
        return { ...this.stats };
    }

    async getNativeCapabilities(): Promise<NativeCapabilities> {
        if (!this.isNativeBridgeAvailable()) return this.mock.getNativeCapabilities();
        const res = await this.sendCommand({
            id: crypto.randomUUID(),
            type: "GET_CAPABILITIES",
            requiresApproval: false,
            createdAt: new Date().toISOString()
        });
        return (res.data as any)?.capabilities || this.mock.getNativeCapabilities();
    }

    async getDeviceProfile(): Promise<DeviceProfile> {
        if (!this.isNativeBridgeAvailable()) return this.mock.getDeviceProfile();
        const res = await this.sendCommand({
             id: crypto.randomUUID(),
             type: "GET_DEVICE_PROFILE",
             requiresApproval: false,
             createdAt: new Date().toISOString()
        });
        return (res.data as DeviceProfile) || this.mock.getDeviceProfile();
    }

    async getStorageStatus(): Promise<StorageStatus> {
         if (!this.isNativeBridgeAvailable()) return this.mock.getStorageStatus();
         const res = await this.sendCommand({
             id: crypto.randomUUID(),
             type: "GET_STORAGE_STATUS",
             requiresApproval: false,
             createdAt: new Date().toISOString()
        });
        return (res.data as StorageStatus) || this.mock.getStorageStatus();
    }

    async getModelRuntimeStatus(): Promise<ModelRuntimeStatus> {
         if (!this.isNativeBridgeAvailable()) return this.mock.getModelRuntimeStatus();
         const res = await this.sendCommand({
             id: crypto.randomUUID(),
             type: "GET_MODEL_STATUS",
             requiresApproval: false,
             createdAt: new Date().toISOString()
        });
        return (res.data as ModelRuntimeStatus) || this.mock.getModelRuntimeStatus();
    }

    public receiveResponse(responseJson: string) {
        try {
            const response = JSON.parse(responseJson);
            if (!response || typeof response.id !== 'string' || typeof response.ok !== 'boolean') {
                throw new Error("Malformed response schema");
            }
            
            const pending = this.pendingRequests.get(response.id);
            if (!pending) {
                console.warn(`[NativeBridge] Received response for unknown or timed out ID: ${response.id}`);
                return;
            }

            clearTimeout(pending.timer);
            this.pendingRequests.delete(response.id);

            if (!response.ok && response.error) {
                this.stats.lastError = response.error.safeMessage || 'Unknown native error';
                response.error = {
                    code: String(response.error.code || 'UNKNOWN'),
                    safeMessage: String(response.error.safeMessage || 'An error occurred')
                };
            }

            this.stats.lastCheck = new Date().toISOString();
            pending.resolve(response);
        } catch (e) {
            console.error("[NativeBridge] Failed to parse/validate native response", e);
        }
    }

    private securityGuard(command: NativeCommand): boolean {
        if (command.payload) {
             const payloadStr = JSON.stringify(command.payload).toLowerCase();
             if (payloadStr.includes('api_key') || payloadStr.includes('sk-') || 
                 payloadStr.includes('password') || payloadStr.includes('token') || 
                 payloadStr.includes('credential') || payloadStr.includes('secret')) {
                 return false;
             }
        }
        
        if (command.type === 'WRITE_NATIVE_MEMORY' || command.type === 'READ_NATIVE_MEMORY') {
            if (!command.localOnly) {
                 return false;
            }
        }
        return true;
    }

    async sendCommand(command: NativeCommand): Promise<NativeResponse> {
        this.stats.lastCheck = new Date().toISOString();
        if (!this.securityGuard(command)) {
             const err = "SECURITY_GUARD_BLOCK: Unsafe payload detected (secrets/credentials/privacy violation)";
             this.stats.lastError = err;
             return {
                 id: command.id,
                 ok: false,
                 error: { code: 'SECURITY_BLOCKED', safeMessage: err }
             };
        }

        if (!this.isNativeBridgeAvailable()) {
            return this.mock.sendCommand(command);
        }

        console.log(`[NativeBridge] Executing safe command ${command.type}`);

        return new Promise((resolve) => {
            const timer = window.setTimeout(() => {
                if (this.pendingRequests.has(command.id)) {
                    this.pendingRequests.delete(command.id);
                    this.stats.timeoutCount++;
                    this.stats.lastError = "Native command timeout";
                    resolve({
                         id: command.id,
                         ok: false,
                         error: { code: 'TIMEOUT', safeMessage: 'Native execution timed out after 10s' }
                    });
                }
            }, 10000);

            this.pendingRequests.set(command.id, { resolve, reject: resolve, timer });

            try {
                window.AndroidBridge!.postMessage(JSON.stringify(command));
            } catch (e) {
                clearTimeout(timer);
                this.pendingRequests.delete(command.id);
                this.stats.lastError = "Bridge transmission failure";
                resolve({
                     id: command.id,
                     ok: false,
                     error: { code: 'TRANSMISSION_FAILED', safeMessage: 'Failed to post message to native bridge' }
                });
            }
        });
    }
}

export const nativeBridge = new NativeBridgeClient();

