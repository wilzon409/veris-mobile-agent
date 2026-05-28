export type NativeCommandType = "GET_DEVICE_PROFILE" | "GET_STORAGE_STATUS" | "GET_MODEL_STATUS" | "WRITE_AUDIT_LOG" | "READ_NATIVE_MEMORY" | "WRITE_NATIVE_MEMORY" | "GET_CAPABILITIES";

export interface NativeCommand {
  id: string;
  type: NativeCommandType;
  payload?: unknown;
  requiresApproval: boolean;
  localOnly?: boolean;
  createdAt: string;
}

export interface NativeResponse {
  id: string;
  ok: boolean;
  data?: unknown;
  error?: {
    code: string;
    safeMessage: string;
  };
}

export interface NativeCapabilities {
  hasNeuralProcessingUnit: boolean;
  hasSecureEnclave: boolean;
  hasNativeMemoryDb: boolean;
  hasPhoneOps: boolean;
}

export interface DeviceProfile {
  deviceType: "Unknown" | "Android" | "Web";
  modelName: string;
  osVersion: string;
}

export interface StorageStatus {
  type: "Web LocalStorage" | "Native SQLite" | "Native Room" | "Native unavailable";
  availableMegabytes: number;
}

export interface ModelRuntimeStatus {
  type: "WebLLM" | "Native ExecuTorch" | "Native TFLite" | "Web Prototype" | "Native unavailable";
  activeModel: string;
}

export interface NativeBridgeStats {
  mode: string;
  lastCheck: string | null;
  lastError: string | null;
  pendingCount: number;
  timeoutCount: number;
}

export interface INativeBridge {
  isNativeBridgeAvailable(): boolean;
  getNativeCapabilities(): Promise<NativeCapabilities>;
  getDeviceProfile(): Promise<DeviceProfile>;
  getStorageStatus(): Promise<StorageStatus>;
  getModelRuntimeStatus(): Promise<ModelRuntimeStatus>;
  sendCommand(command: NativeCommand): Promise<NativeResponse>;
  getStats(): NativeBridgeStats;
}
