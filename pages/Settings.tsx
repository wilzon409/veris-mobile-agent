
import React, { useState, useEffect } from 'react';
import { AVAILABLE_PROVIDERS, orchestrator } from '../services/orchestrator';
import { RuntimeMode } from '../services/providerRouter';
import { SyncService, SyncStatus } from '../services/sync';
import { memoryService } from '../services/memory/VerisMemoryService';
import { nativeBridge } from '../services/native/NativeBridgeClient';
import { NativeCapabilities, DeviceProfile, StorageStatus, ModelRuntimeStatus } from '../services/native/NativeBridgeTypes';
import { HFModel } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsProps {
  allowNet: boolean;
  setAllowNet: (val: boolean) => void;
  gpuAcceleration: boolean;
  setGpuAcceleration: (val: boolean) => void;
  displayMode: 'folded' | 'unfolded';
  setDisplayMode: (mode: 'folded' | 'unfolded') => void;
}

interface ModelRowProps { model: HFModel, onToggleNPU: (id: string) => void | Promise<void>, key?: string | number }
const ModelRow: React.FC<ModelRowProps> = ({ model, onToggleNPU }) => (
  <div className="flex flex-col gap-4 p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${model.isMappedToNPU ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-white/5 border-white/10 text-gray-600'}`}>
          <i className={`fa-solid ${model.format === 'GGUF' ? 'fa-box-open' : 'fa-cube'} text-sm`}></i>
        </div>
        <div>
          <h5 className="text-sm font-black uppercase tracking-tight text-gray-200">{model.name}</h5>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[9px] text-gray-500 font-black uppercase px-1.5 py-0.5 bg-white/5 rounded leading-none">{model.size}</span>
            <span className="text-[9px] text-cyan-400/60 font-mono uppercase px-1.5 py-0.5 border border-cyan-500/10 rounded leading-none">{model.quantization}</span>
            <span className="text-[9px] text-gray-600 font-mono uppercase leading-none">{model.format}</span>
          </div>
        </div>
      </div>
      <button 
        onClick={() => onToggleNPU(model.id)}
        disabled={model.isProvisioning || !model.isDownloaded}
        className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${
          model.isMappedToNPU 
          ? 'bg-blue-500 text-white border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
          : model.isProvisioning
            ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
            : 'bg-white/5 text-gray-500 border-white/10 hover:border-white/20'
        } disabled:opacity-30`}
      >
        {model.isProvisioning ? 'Mapping...' : model.isMappedToNPU ? 'Mapped' : 'Map to NPU'}
      </button>
    </div>

    <div className="flex flex-wrap gap-2">
      {model.agentCapabilities?.map(cap => (
        <span key={cap} className="text-[7px] font-black uppercase tracking-widest px-2 py-0.5 bg-white/5 text-gray-500 rounded-full border border-white/5 group-hover:border-gray-500/20 transition-all">
          {cap}
        </span>
      ))}
      {!model.isDownloaded && (
        <span className="text-[7px] font-black uppercase tracking-widest px-2 py-0.5 bg-orange-500/10 text-orange-400 rounded-full border border-orange-500/20">
          Sync Required
        </span>
      )}
    </div>

    {model.isProvisioning && (
      <div className="w-full bg-white/5 h-0.5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${model.provisioningProgress}%` }}
          className="h-full bg-blue-500"
        ></motion.div>
      </div>
    )}
  </div>
);

export const Settings: React.FC<SettingsProps> = ({ 
  allowNet, 
  setAllowNet, 
  gpuAcceleration, 
  setGpuAcceleration, 
  displayMode, 
  setDisplayMode 
}) => {
  const [selectedProvider, setSelectedProvider] = useState(localStorage.getItem('veris_web_provider') || RuntimeMode.PROTOTYPE_SIM);
  const [openRouterKey, setOpenRouterKey] = useState(sessionStorage.getItem('veris_openrouter_key') || '');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(SyncService.getStatus());
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLocked, setIsLocked] = useState(memoryService.isVaultLocked());
  const [models, setModels] = useState<HFModel[]>([]);
  
  const [pinPromptOpen, setPinPromptOpen] = useState(false);
  const [vaultPin, setVaultPin] = useState('');
  const [syncMode, setSyncMode] = useState<'export'|'import'>('export');
  const [syncPromptOpen, setSyncPromptOpen] = useState(false);
  const [importJson, setImportJson] = useState('');

  const [deviceProfile, setDeviceProfile] = useState<DeviceProfile | null>(null);
  const [storageStatus, setStorageStatus] = useState<StorageStatus | null>(null);
  const [modelRuntime, setModelRuntime] = useState<ModelRuntimeStatus | null>(null);
  const [bridgeStats, setBridgeStats] = useState(nativeBridge.getStats());

  useEffect(() => {
    const savedModels = localStorage.getItem('veris_registry');
    if (savedModels) {
      setModels(JSON.parse(savedModels));
    }

    const loadNativeStatus = async () => {
      const dp = await nativeBridge.getDeviceProfile();
      const ss = await nativeBridge.getStorageStatus();
      const mr = await nativeBridge.getModelRuntimeStatus();
      setDeviceProfile(dp);
      setStorageStatus(ss);
      setModelRuntime(mr);
    };
    loadNativeStatus();
    
    const interval = setInterval(() => {
        setBridgeStats(nativeBridge.getStats());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleNPU = async (id: string) => {
    const model = models.find(m => m.id === id);
    if (!model || !model.isDownloaded) return;

    if (model.isMappedToNPU) {
      const next = models.map(m => m.id === id ? { ...m, isMappedToNPU: false } : m);
      setModels(next);
      localStorage.setItem('veris_registry', JSON.stringify(next));
      return;
    }

    setModels(prev => prev.map(m => m.id === id ? { ...m, isProvisioning: true, provisioningProgress: 0 } : m));

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      if (progress >= 100) {
        clearInterval(interval);
        setModels(prev => {
          const next = prev.map(m => m.id === id ? { ...m, isMappedToNPU: true, isProvisioning: false } : m);
          localStorage.setItem('veris_registry', JSON.stringify(next));
          return next;
        });
      } else {
        setModels(prev => prev.map(m => m.id === id ? { ...m, provisioningProgress: progress } : m));
      }
    }, 200);
  };

  const updateProvider = (id: string) => {
    setSelectedProvider(id);
    localStorage.setItem('veris_web_provider', id);
  };

  const handleKeyChange = (val: string) => {
    setOpenRouterKey(val);
    sessionStorage.setItem('veris_openrouter_key', val);
    localStorage.removeItem('veris_openrouter_key'); // Just ensure it's never here
  };

  const handleSync = async () => {
    if (!vaultPin) return;
    setIsSyncing(true);
    try {
       const payload = syncMode === 'export' ? { pin: vaultPin } : { pin: vaultPin, importData: importJson };
       const status = await SyncService.performSync(allowNet, payload);
       setSyncStatus(status);
       setSyncPromptOpen(false);
       setVaultPin('');
       setImportJson('');
    } catch (e: any) {
       alert("Error during sync: " + e.message);
    }
    setIsSyncing(false);
  };

  const toggleLock = async () => {
    if (!pinPromptOpen) {
       setPinPromptOpen(true);
       return;
    }
    if (!vaultPin) return;

    if (isLocked) {
      const success = await orchestrator.unlockVault(vaultPin);
      if (success) {
        setIsLocked(false);
        setPinPromptOpen(false);
        setVaultPin('');
      } else {
        alert("Incorrect passphrase or corrupted vault.");
      }
    } else {
      const success = await orchestrator.lockVault(vaultPin);
      if (success) {
        setIsLocked(true);
        setPinPromptOpen(false);
        setVaultPin('');
      }
    }
  };

  // derived mask
  const maskedKey = openRouterKey && openRouterKey.length > 8 
    ? openRouterKey.substring(0, 5) + "..." + openRouterKey.substring(openRouterKey.length - 4)
    : "";

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">System Config</h2>
          <p className="text-gray-500 uppercase text-[10px] font-black tracking-[0.4em] mt-2">Open WebUI Implementation • Kernel v1.1</p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
            <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest">Local-First Architecture</span>
            <div className="px-3 py-1 bg-white/5 rounded-lg text-[9px] font-mono text-gray-400">ID: veris_os_core_77x</div>
        </div>
      </div>

      {/* Security Gating */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Security</h3>
            <span className="text-[8px] font-black bg-blue-600/20 px-2 py-0.5 rounded text-blue-400 uppercase tracking-widest">Safe Mode</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
           {/* Master Lock */}
           <div className="glass p-8 rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-red-500/[0.05] to-transparent relative overflow-hidden">
              <AnimatePresence>
                {pinPromptOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute inset-0 z-10 bg-black/90 backdrop-blur-md p-6 flex flex-col justify-center border-b border-red-500/20"
                  >
                    <h5 className="text-[10px] uppercase font-black tracking-widest text-red-400 mb-4">{isLocked ? 'Enter Passphrase to Decrypt' : 'Create Passphrase to Encrypt'}</h5>
                    <input 
                      type="password"
                      value={vaultPin}
                      onChange={e => setVaultPin(e.target.value)}
                      placeholder="Passphrase"
                      className="w-full bg-black/60 border border-red-500/30 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500 text-sm font-mono text-white mb-4"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button onClick={toggleLock} className="flex-1 bg-red-500 hover:bg-red-400 text-white rounded-xl py-3 text-[10px] font-black uppercase tracking-widest transition-all">Confirm</button>
                      <button onClick={() => { setPinPromptOpen(false); setVaultPin(''); }} className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl py-3 text-[10px] font-black uppercase tracking-widest transition-all">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
           
              <div className="flex items-center justify-between mb-8">
                 <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center border border-red-500/20">
                    <i className={`fa-solid ${isLocked ? 'fa-lock' : 'fa-unlock'} text-red-500`}></i>
                 </div>
                 <button 
                  onClick={toggleLock}
                  className={`px-8 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isLocked ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                 >
                    {isLocked ? 'Decrypt Vault' : 'Master Lock'}
                 </button>
              </div>
              <h4 className="text-sm font-black text-white uppercase mb-2">Neural Vault Lock (AES-GCM)</h4>
              <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                Encrypts all local memories and agent context using WebCrypto AES-GCM. Data becomes completely inaccessible until decrypted.
              </p>
           </div>

           {/* ALLOW_NET Master Switch */}
           <div className="flex flex-col gap-6">
             <div className="flex items-center justify-between p-8 rounded-[2.5rem] bg-black/40 border border-white/10">
               <div className="max-w-md pr-4">
                 <h4 className="font-black text-gray-200 uppercase text-xs">ALLOW_NET Protocol</h4>
                 <p className="text-[10px] text-gray-500 mt-2 leading-relaxed font-medium">
                   Ultimate kill-switch for external telematics. If OFF, operates in total isolation.
                 </p>
               </div>
               <button 
                 onClick={() => setAllowNet(!allowNet)}
                 className={`w-16 h-8 rounded-full relative transition-all duration-500 ease-in-out shrink-0 ${allowNet ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-gray-800'}`}
               >
                 <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg transition-all duration-500 ${allowNet ? 'translate-x-8' : ''}`}></div>
               </button>
             </div>
           </div>
        </div>
      </section>

      {/* Provider / OpenRouter */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Provider / OpenRouter</h3>
            <span className="text-[8px] font-black bg-orange-600/20 px-2 py-0.5 rounded text-orange-400 uppercase tracking-widest">Active API</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {AVAILABLE_PROVIDERS.map(provider => (
            <button
              key={provider.id}
              onClick={() => updateProvider(provider.id)}
              className={`p-6 rounded-3xl border text-left transition-all relative overflow-hidden group ${
                selectedProvider === provider.id 
                ? 'bg-blue-600/10 border-blue-500 text-white ring-2 ring-blue-500/20' 
                : 'bg-white/[0.02] border-white/10 text-gray-500 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <i className={`fa-solid ${provider.id === RuntimeMode.OPENROUTER_EXTERNAL ? 'fa-mask' : 'fa-brain'} text-lg ${selectedProvider === provider.id ? 'text-blue-400' : ''}`}></i>
                {provider.requiresNet && (
                    <div className="group-hover:animate-pulse">
                        <i className="fa-solid fa-wifi text-[9px] text-orange-500/60"></i>
                    </div>
                )}
              </div>
              <h4 className="text-xs font-black uppercase tracking-widest mb-2">{provider.name}</h4>
              <p className="text-[10px] leading-relaxed opacity-60 font-medium">{provider.description}</p>
            </button>
          ))}
        </div>

        <div className="glass p-8 rounded-[2.5rem] border border-white/10 bg-orange-600/[0.02]">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center border border-orange-500/20 text-orange-500">
               <i className="fa-solid fa-key"></i>
            </div>
            <div>
               <h4 className="text-sm font-black uppercase tracking-widest text-white">OpenRouter Gateway Key</h4>
               <p className="text-[10px] text-gray-500 uppercase font-black">Configure your OpenRouter API Key</p>
            </div>
          </div>
          <div className="space-y-4">
             <div className="flex flex-col gap-2">
                <div className="flex gap-3">
                  <input 
                    type="password"
                    placeholder={openRouterKey ? `Configured as ${maskedKey} (Type to replace)` : "Enter sk-or-v1-..."}
                    value=""
                    onChange={(e) => handleKeyChange(e.target.value)}
                    className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-orange-500/50 text-sm font-mono text-white"
                  />
                  <button 
                    onClick={() => handleKeyChange('')}
                    className="px-6 bg-white/5 hover:bg-white/10 text-gray-400 rounded-2xl border border-white/5 font-black text-[10px] uppercase tracking-widest transition-all">
                    Clear Key
                  </button>
                </div>
                <p className="text-[9px] text-red-500 mt-2 flex items-center gap-2 font-bold bg-red-500/10 p-2 rounded-xl border border-red-500/20">
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  Keys are stored in SessionStorage only. They will be cleared when you close the tab.
                </p>
             </div>
          </div>
        </div>
      </section>

      {/* Local LLM (NPU Resident Models) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
           <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Local LLM</h3>
           <span className="text-[8px] font-black text-white uppercase tracking-widest bg-blue-500/20 px-2 py-0.5 rounded">NPU RESIDENT</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {models.filter(m => m.source === 'local').map(model => (
            <ModelRow 
              key={model.id} 
              model={model} 
              onToggleNPU={toggleNPU} 
            />
          ))}
          {models.filter(m => m.source === 'local').length === 0 && (
            <div className="col-span-2 p-12 text-center glass rounded-3xl border border-dashed border-white/10">
               <i className="fa-solid fa-box-open text-3xl text-gray-700 mb-4 block"></i>
               <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">No local weights provisioned. Visit Marketplace.</p>
            </div>
          )}
        </div>
      </section>

      {/* Memory / Export */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Memory / Export</h3>
            <span className="text-[8px] font-black bg-cyan-600/20 px-2 py-0.5 rounded text-cyan-400 uppercase tracking-widest">Local Files</span>
        </div>
        
        <div className="glass p-8 rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-cyan-500/[0.05] to-transparent relative overflow-hidden">
          <AnimatePresence>
            {syncPromptOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute inset-0 z-10 bg-black/90 backdrop-blur-md p-6 flex flex-col justify-center border-b border-cyan-500/20"
              >
                <h5 className="text-[10px] uppercase font-black tracking-widest text-cyan-400 mb-4">{syncMode === 'export' ? 'Passphrase for Export' : 'Passphrase & Data for Import'}</h5>
                <input 
                  type="password"
                  value={vaultPin}
                  onChange={e => setVaultPin(e.target.value)}
                  placeholder="Passphrase"
                  className="w-full bg-black/60 border border-cyan-500/30 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500 text-sm font-mono text-white mb-2"
                />
                {syncMode === 'import' && (
                   <textarea 
                     value={importJson}
                     onChange={e => setImportJson(e.target.value)}
                     placeholder="Paste Vault JSON Content"
                     className="w-full bg-black/60 border border-cyan-500/30 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500 text-xs font-mono text-white mb-2 h-20 resize-none"
                   />
                )}
                <div className="flex gap-2">
                  <button onClick={handleSync} className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl py-3 text-[10px] font-black uppercase tracking-widest transition-all">Confirm</button>
                  <button onClick={() => { setSyncPromptOpen(false); setVaultPin(''); setImportJson(''); }} className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl py-3 text-[10px] font-black uppercase tracking-widest transition-all">Cancel</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mb-4">
             <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/20">
                <i className={`fa-solid fa-file-shield text-cyan-400 ${isSyncing ? 'animate-bounce' : ''}`}></i>
             </div>
             <div className="flex gap-2">
                <button 
                  onClick={() => { setSyncMode('export'); setSyncPromptOpen(true); }}
                  disabled={isSyncing}
                  className="px-6 py-2 rounded-xl bg-cyan-500/10 text-[9px] font-black text-cyan-400 uppercase tracking-widest hover:bg-cyan-500/20 disabled:opacity-50 transition-all border border-cyan-500/20"
                >
                  Export
                </button>
                <button 
                  onClick={() => { setSyncMode('import'); setSyncPromptOpen(true); }}
                  disabled={isSyncing}
                  className="px-6 py-2 rounded-xl bg-white/5 text-[9px] font-black text-gray-400 uppercase tracking-widest hover:bg-white/10 hover:text-white disabled:opacity-50 transition-all border border-white/10"
                >
                  Import
                </button>
             </div>
          </div>
          <h4 className="text-sm font-black text-white uppercase mb-2">Local File Backup</h4>
          <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
             Export or import your AES-GCM encrypted vault data as a local file. No cloud or network sync exists.
          </p>
        </div>
      </section>

      {/* Native Runtime Status */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Native Runtime Status</h3>
            <span className="text-[8px] font-black bg-emerald-600/20 px-2 py-0.5 rounded text-emerald-400 uppercase tracking-widest">
              {bridgeStats.mode}
            </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
           {/* Device Profile */}
           <div className="p-6 bg-black/40 rounded-[2rem] border border-white/5 flex flex-col items-start gap-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 text-emerald-500">
                  <i className="fa-solid fa-mobile-screen"></i>
              </div>
              <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-300">Device</h4>
                  <p className="text-[10px] text-gray-500 font-bold mt-1">
                    {deviceProfile?.deviceType} • {deviceProfile?.modelName}
                  </p>
                  <p className="text-[9px] text-gray-600 font-mono mt-1">OS: {deviceProfile?.osVersion}</p>
              </div>
           </div>

           {/* Storage Status */}
           <div className="p-6 bg-black/40 rounded-[2rem] border border-white/5 flex flex-col items-start gap-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 text-emerald-500">
                  <i className="fa-solid fa-hard-drive"></i>
              </div>
              <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-300">Storage</h4>
                  <p className="text-[10px] text-gray-500 font-bold mt-1">
                    {storageStatus?.type}
                  </p>
                  <p className="text-[9px] text-gray-600 font-mono mt-1">Available: {storageStatus?.availableMegabytes} MB</p>
              </div>
           </div>

           {/* Model Runtime */}
           <div className="p-6 bg-black/40 rounded-[2rem] border border-white/5 flex flex-col items-start gap-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 text-emerald-500">
                  <i className="fa-solid fa-microchip"></i>
              </div>
              <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-300">Model Runtime</h4>
                  <p className="text-[10px] text-gray-500 font-bold mt-1">
                    {modelRuntime?.type}
                  </p>
                  <p className="text-[9px] text-gray-600 font-mono mt-1">Active: {modelRuntime?.activeModel}</p>
              </div>
           </div>
        </div>

        {/* Bridge Diagnostics */}
        <div className="p-4 bg-black/30 rounded-2xl border border-white/5 text-[9px] font-mono text-gray-500 flex justify-between">
           <div className="flex gap-6">
              <span>PENDING_REQ: <span className="text-cyan-400">{bridgeStats.pendingCount}</span></span>
              <span>TIMEOUTS: <span className="text-amber-400">{bridgeStats.timeoutCount}</span></span>
              <span>LAST_CHECK: {bridgeStats.lastCheck ? new Date(bridgeStats.lastCheck).toLocaleTimeString() : 'N/A'}</span>
           </div>
           {bridgeStats.lastError && (
              <span className="text-red-400/80 max-w-[200px] truncate" title={bridgeStats.lastError}>ERR: {bridgeStats.lastError}</span>
           )}
        </div>
      </section>

      {/* Developer Options */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-gray-500">Developer Options</h3>
            <span className="text-[8px] font-black bg-purple-500/20 px-2 py-0.5 rounded text-purple-400 uppercase tracking-widest">Advanced</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <button 
            onClick={() => setDisplayMode('unfolded')}
            className={`p-6 rounded-3xl border text-left transition-all ${displayMode === 'unfolded' ? 'bg-blue-600/10 border-blue-500' : 'bg-white/[0.02] border-white/10 opacity-50'}`}
          >
            <i className="fa-solid fa-expand text-xl text-blue-400 mb-4 block"></i>
            <h4 className="text-xs font-black uppercase tracking-widest text-white">Large Display View</h4>
          </button>
          <button 
            onClick={() => setDisplayMode('folded')}
            className={`p-6 rounded-3xl border text-left transition-all ${displayMode === 'folded' ? 'bg-orange-600/10 border-orange-500' : 'bg-white/[0.02] border-white/10 opacity-50'}`}
          >
            <i className="fa-solid fa-compress text-xl text-orange-400 mb-4 block"></i>
            <h4 className="text-xs font-black uppercase tracking-widest text-white">Cover Display View</h4>
          </button>
        </div>

        <div className="flex items-center justify-between p-8 rounded-[2.5rem] bg-black/40 border border-white/10">
          <div className="max-w-md">
            <div className="flex items-center gap-2">
              <h4 className="font-black text-gray-200 uppercase text-xs">WebGPU Acceleration</h4>
              <span className="text-[7px] bg-cyan-500/20 text-cyan-400 px-1.5 py-0.5 rounded uppercase font-black tracking-widest">Experimental</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-2 leading-relaxed font-medium">
              Offload neural compute to device GPU via WebGPU.
            </p>
          </div>
          <button 
            onClick={() => setGpuAcceleration(!gpuAcceleration)}
            className={`w-16 h-8 rounded-full relative transition-all shrink-0 ${gpuAcceleration ? 'bg-cyan-500' : 'bg-gray-800'}`}
          >
            <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-all ${gpuAcceleration ? 'translate-x-8' : ''}`}></div>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {[
             { label: 'Architecture', value: 'ARM64-v8a', icon: 'fa-microchip' },
             { label: 'Runtime', value: 'Kotlin/JVM', icon: 'fa-code' },
             { label: 'NPU Bridge', value: 'Custom-Derived', icon: 'fa-bridge' },
             { label: 'Native Libs', value: 'Extracted', icon: 'fa-folder-open' }
           ].map((spec, i) => (
             <div key={i} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col items-center text-center">
                <i className={`fa-solid ${spec.icon} text-xs text-purple-400 mb-2`}></i>
                <span className="text-[7px] text-gray-600 font-black uppercase tracking-widest leading-none mb-1">{spec.label}</span>
                <span className="text-[9px] font-black text-white uppercase">{spec.value}</span>
             </div>
           ))}
        </div>
      </section>

      <div className="pt-10 flex justify-center">
        <div className="flex items-center gap-2 opacity-30">
            <i className="fa-solid fa-microchip text-xs"></i>
            <span className="text-[8px] font-black uppercase tracking-[0.5em]">Veris Distributed Intelligence System</span>
        </div>
      </div>
    </div>
  );
};
