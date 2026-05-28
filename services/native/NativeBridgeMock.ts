import { INativeBridge, NativeCapabilities, DeviceProfile, StorageStatus, ModelRuntimeStatus, NativeCommand, NativeResponse, NativeBridgeStats } from './NativeBridgeTypes';

export class NativeBridgeMock implements INativeBridge {
    isNativeBridgeAvailable(): boolean {
        return false;
    }

    getStats(): NativeBridgeStats {
        return {
             mode: "WEB_PROTOTYPE",
             lastCheck: new Date().toISOString(),
             lastError: null,
             pendingCount: 0,
             timeoutCount: 0
        };
    }

    async getNativeCapabilities(): Promise<NativeCapabilities> {
        return {
            hasNeuralProcessingUnit: false,
            hasSecureEnclave: false,
            hasNativeMemoryDb: false,
            hasPhoneOps: false
        };
    }

    async getDeviceProfile(): Promise<DeviceProfile> {
        return {
            deviceType: "Unknown",
            modelName: "Web Browser / Z Fold Placeholder",
            osVersion: "N/A"
        };
    }

    async getStorageStatus(): Promise<StorageStatus> {
        return {
            type: "Web LocalStorage",
            availableMegabytes: 5
        };
    }

    async getModelRuntimeStatus(): Promise<ModelRuntimeStatus> {
        return {
            type: "Web Prototype",
            activeModel: "N/A"
        };
    }

    async sendCommand(command: NativeCommand): Promise<NativeResponse> {
        return new Promise((resolve) => {
             setTimeout(() => {
                 resolve({
                     id: command.id,
                     ok: false,
                     error: {
                         code: "BRIDGE_UNAVAILABLE",
                         safeMessage: "Native bridge is not available in web prototype mode."
                     }
                 });
             }, 100);
        });
    }
}
