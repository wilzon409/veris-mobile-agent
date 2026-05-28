
import React, { useState, useEffect } from 'react';
import { HFModel } from '../types';

export const ModelRegistry: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [models, setModels] = useState<HFModel[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('veris_registry');
    if (saved) {
      setModels(JSON.parse(saved));
    } else {
      const initial: HFModel[] = [
        { id: '1', name: 'Qwen 2.5 7B Instruct', repo: 'Qwen/Qwen2.5-7B-Instruct-GGUF', size: '5.2 GB', downloads: '1.2M', isDownloaded: true, isMappedToNPU: true, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['code', 'logic'], source: 'local' },
        { id: '2', name: 'DeepSeek R1 Distill', repo: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-7B', size: '4.8 GB', downloads: '800k', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['reasoning'], source: 'local' },
        { id: '3', name: 'Gemma 2 9B IT', repo: 'google/gemma-2-9b-it-GGUF', size: '6.4 GB', downloads: '3.1M', isDownloaded: true, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['general', 'communication'], source: 'local' },
        { id: '4', name: 'Phi-4 Mini', repo: 'microsoft/phi-4-mini-gguf', size: '0.9 GB', downloads: '400k', isDownloaded: true, isMappedToNPU: true, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['math'], source: 'local' },
        { id: 'or-1', name: 'Mistral 7B v0.3 (Free)', repo: 'mistralai/mistral-7b-instruct', size: 'Cloud', downloads: '10M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['general', 'swarm'], source: 'openrouter', isFree: true },
        { id: 'or-2', name: 'Llama 3.2 11B (Free)', repo: 'meta-llama/llama-3.2-11b-vision-instruct', size: 'Cloud', downloads: '25M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['vision', 'swarm'], source: 'openrouter', isFree: true },
        { id: 'or-3', name: 'Gemma 2 9B (Free)', repo: 'google/gemma-2-9b-it', size: 'Cloud', downloads: '15M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['logic', 'swarm'], source: 'openrouter', isFree: true },
        { id: 'or-4', name: 'Qwen 2.5 72B (Free)', repo: 'qwen/qwen-2.5-72b-instruct', size: 'Cloud', downloads: '8M+', isDownloaded: true, isMappedToNPU: false, quantization: 'BF16', format: 'EXL2', agentCapabilities: ['code', 'swarm'], source: 'openrouter', isFree: true },
        { id: 'or-5', name: 'Hermes 3 Llama 3.1 (Free)', repo: 'nousresearch/hermes-3-llama-3.1-405b', size: 'Cloud', downloads: '2M+', isDownloaded: true, isMappedToNPU: false, quantization: 'FP16', format: 'EXL2', agentCapabilities: ['roleplay', 'swarm'], source: 'openrouter', isFree: true },
        { id: '6', name: 'Gemma 2 27B IT', repo: 'google/gemma-2-27b-it-GGUF', size: '16.2 GB', downloads: '1.2M', isDownloaded: false, isMappedToNPU: false, quantization: 'Q4_K_M', format: 'GGUF', agentCapabilities: ['expert', 'agent_planning'], source: 'local' },
      ];
      setModels(initial);
      localStorage.setItem('veris_registry', JSON.stringify(initial));
    }
  }, []);

  const startDownload = async (id: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setModels(prev => {
          const next = prev.map(m => m.id === id ? { ...m, isDownloaded: true, downloadProgress: 100 } : m);
          localStorage.setItem('veris_registry', JSON.stringify(next));
          return next;
        });
      } else {
        setModels(prev => prev.map(m => m.id === id ? { ...m, downloadProgress: progress } : m));
      }
    }, 400);
  };

  const toggleNPU = async (id: string) => {
    const model = models.find(m => m.id === id);
    if (!model) return;

    if (model.isMappedToNPU) {
      setModels(prev => prev.map(m => m.id === id ? { ...m, isMappedToNPU: false, operationStatus: 'success' } : m));
      return;
    }

    // Start provisioning
    setModels(prev => prev.map(m => m.id === id ? { ...m, isProvisioning: true, provisioningProgress: 0, operationStatus: null } : m));

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 25;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setModels(prev => {
          const nextState = prev.map(m => m.id === id ? { 
            ...m, 
            isMappedToNPU: true, 
            isMappedToGPU: false, // Mutual exclusive for simulation drama
            isProvisioning: false, 
            provisioningProgress: undefined,
            operationStatus: 'success'
          } : m);
          
          localStorage.setItem('veris_registry', JSON.stringify(nextState.map(({operationStatus, isEjecting, isProvisioning, ...rest}) => rest)));
          return nextState;
        });
        setTimeout(() => {
          setModels(prev => prev.map(m => m.id === id ? { ...m, operationStatus: null } : m));
        }, 2000);
      } else {
        setModels(prev => prev.map(m => m.id === id ? { ...m, provisioningProgress: progress } : m));
      }
    }, 300);
  };

  const toggleGPU = async (id: string) => {
    const model = models.find(m => m.id === id);
    if (!model) return;

    if (model.isMappedToGPU) {
      setModels(prev => prev.map(m => m.id === id ? { ...m, isMappedToGPU: false, operationStatus: 'success' } : m));
      return;
    }

    setModels(prev => prev.map(m => m.id === id ? { ...m, isProvisioning: true, provisioningProgress: 0, operationStatus: null } : m));

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setModels(prev => {
          const nextState = prev.map(m => m.id === id ? { 
            ...m, 
            isMappedToGPU: true, 
            isMappedToNPU: false,
            isProvisioning: false, 
            provisioningProgress: undefined,
            operationStatus: 'success'
          } : m);
          localStorage.setItem('veris_registry', JSON.stringify(nextState.map(({operationStatus, isEjecting, isProvisioning, ...rest}) => rest)));
          return nextState;
        });
        setTimeout(() => {
          setModels(prev => prev.map(m => m.id === id ? { ...m, operationStatus: null } : m));
        }, 2000);
      } else {
        setModels(prev => prev.map(m => m.id === id ? { ...m, provisioningProgress: progress } : m));
      }
    }, 200);
  };

  const ejectWeights = (id: string) => {
    setModels(prev => prev.map(m => m.id === id ? { ...m, isEjecting: true, operationStatus: null } : m));

    setTimeout(() => {
      setModels(prev => {
        const nextState = prev.map(m => m.id === id ? { 
          ...m, 
          isDownloaded: false, 
          isMappedToNPU: false, 
          isMappedToGPU: false,
          downloadProgress: undefined,
          isEjecting: false,
          operationStatus: 'success'
        } : m);

        localStorage.setItem('veris_registry', JSON.stringify(nextState.map(({operationStatus, isEjecting, isProvisioning, ...rest}) => rest)));
        return nextState;
      });
      setTimeout(() => {
        setModels(prev => prev.map(m => m.id === id ? { ...m, operationStatus: null } : m));
      }, 2000);
    }, 1200);
  };

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncProgress(0);

    // Simulated network & registry fetch
    for (let i = 0; i <= 100; i += 10) {
      setSyncProgress(i);
      await new Promise(r => setTimeout(r, 80));
    }

    if (search.trim()) {
      const newModel: HFModel = {
        id: crypto.randomUUID(),
        name: `${search.charAt(0).toUpperCase() + search.slice(1)} GGUF`,
        repo: `community/${search.toLowerCase()}-quantized`,
        size: '3.8 GB',
        downloads: '1.2k',
        isDownloaded: false,
        isMappedToNPU: false,
        quantization: 'Q4_K_M',
        format: 'GGUF',
        source: 'local',
        isFree: true
      };
      const updated = [...models, newModel];
      setModels(updated);
      localStorage.setItem('veris_registry', JSON.stringify(updated));
    }

    setIsSyncing(false);
  };

  const allTypes = Array.from(new Set(models.flatMap(m => m.agentCapabilities || []))).sort();

  const filteredModels = models.filter(m => 
    (m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.repo.toLowerCase().includes(search.toLowerCase())) &&
    (selectedType ? m.agentCapabilities?.includes(selectedType) : true)
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent uppercase tracking-tighter">
            HF Marketplace
          </h2>
          <p className="text-gray-500 text-xs mt-1 uppercase tracking-[0.3em] font-black">
            Kernel Provisioning Interface
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:gap-6 mt-4 md:mt-0">
          <label className="flex items-center gap-2 md:gap-3 glass px-4 py-2.5 rounded-2xl text-[10px] font-black text-white border border-white/20 uppercase tracking-widest hover:bg-white/10 transition-all active:scale-95 whitespace-nowrap cursor-pointer">
            <i className="fa-solid fa-file-import"></i>
            <span className="hidden sm:inline">Import Local Model (GGUF)</span>
            <span className="sm:hidden">Import File</span>
            <input type="file" accept=".gguf,.bin" className="hidden" onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                const file = e.target.files[0];
                const newModel: HFModel = {
                  id: crypto.randomUUID(),
                  name: file.name.replace('.gguf', '').replace('.bin', ''),
                  repo: 'local-file/' + file.name,
                  size: (file.size / (1024 * 1024 * 1024)).toFixed(2) + ' GB',
                  downloads: 'local',
                  isDownloaded: true,
                  isMappedToNPU: true,
                  quantization: 'Custom',
                  format: file.name.endsWith('.gguf') ? 'GGUF' : 'BIN',
                  source: 'local',
                  agentCapabilities: ['general', 'communication']
                };
                setModels(prev => {
                  const updated = [...prev, newModel];
                  localStorage.setItem('veris_registry', JSON.stringify(updated));
                  return updated;
                });
              }
            }} />
          </label>
          <button 
            onClick={() => {
              setIsSyncing(true);
              setTimeout(() => {
                const scanned: HFModel = {
                  id: crypto.randomUUID(),
                  name: 'Local Llama 3 8B GGUF',
                  repo: 'local-scan/llama-3-8b-instruct',
                  size: '4.5 GB',
                  downloads: 'local',
                  isDownloaded: true,
                  isMappedToNPU: false,
                  quantization: 'Q4_0',
                  format: 'GGUF',
                  source: 'local',
                  agentCapabilities: ['general', 'communication']
                };
                setModels(prev => {
                  const updated = [...prev, scanned];
                  localStorage.setItem('veris_registry', JSON.stringify(updated));
                  return updated;
                });
                setIsSyncing(false);
              }, 1500);
            }}
            className="flex items-center gap-2 md:gap-3 glass px-4 py-2.5 rounded-2xl text-[10px] font-black text-purple-400 border border-purple-500/20 uppercase tracking-widest hover:bg-purple-500/10 transition-all active:scale-95 whitespace-nowrap"
          >
            <i className="fa-solid fa-folder-tree"></i>
            <span className="hidden sm:inline">Auto-Scan Local Storage</span>
            <span className="sm:hidden">Scan Local</span>
          </button>
          <button 
            onClick={() => window.location.hash = '#/chat?intent=verify local llms'}
            className="flex items-center gap-2 md:gap-3 glass px-4 py-2.5 rounded-2xl text-[10px] font-black text-blue-400 border border-blue-500/20 uppercase tracking-widest hover:bg-blue-500/10 transition-all active:scale-95 whitespace-nowrap"
          >
            <i className="fa-solid fa-microchip"></i>
            <span className="hidden sm:inline">Verify Models</span>
            <span className="sm:hidden">Verify</span>
          </button>
          <button 
            onClick={() => window.location.hash = '#/chat?intent=run comprehensive system stability test suite'}
            className="flex items-center gap-2 md:gap-3 glass px-4 py-2.5 rounded-2xl text-[10px] font-black text-emerald-400 border border-emerald-500/20 uppercase tracking-widest hover:bg-emerald-500/10 transition-all active:scale-95 whitespace-nowrap"
          >
            <i className="fa-solid fa-flask-vial"></i>
            <span className="hidden sm:inline">Stability Test</span>
            <span className="sm:hidden">Test</span>
          </button>
          <div className="hidden lg:flex items-center gap-3 glass px-5 py-2.5 rounded-2xl text-[10px] font-black text-gray-400 border border-white/5 uppercase tracking-widest">
            <i className="fa-solid fa-microchip text-blue-500"></i>
            <span>NPU: {models.filter(m => m.isMappedToNPU).length * 15}%</span>
          </div>
          <div className="hidden xl:flex items-center gap-3 glass px-5 py-2.5 rounded-2xl text-[10px] font-black text-gray-400 border border-white/5 uppercase tracking-widest">
            <i className="fa-solid fa-server text-yellow-500"></i>
            <span>112.4 GB Free</span>
          </div>
        </div>
      </div>

      <div className="relative group">
        <div className="glass p-5 rounded-3xl flex items-center gap-5 border border-white/10 shadow-2xl focus-within:border-yellow-500/50 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
            <i className={`fa-brands fa-hugging-face text-2xl text-yellow-500 ${isSyncing ? 'animate-bounce' : ''}`}></i>
          </div>
          <input 
            placeholder="Query HuggingFace Hub (e.g. Mistral, DeepSeek)..."
            className="bg-transparent border-none focus:outline-none w-full text-lg font-medium placeholder:text-gray-700 text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSync()}
          />
          <button 
            onClick={handleSync}
            disabled={isSyncing}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-3"
          >
            {isSyncing ? (
              <i className="fa-solid fa-spinner animate-spin"></i>
            ) : (
              <i className="fa-solid fa-magnifying-glass"></i>
            )}
            {isSyncing ? `${syncProgress}%` : 'Sync Hub'}
          </button>
        </div>
        
        {allTypes.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 px-2">
            <button
              onClick={() => setSelectedType(null)}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                selectedType === null 
                  ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' 
                  : 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10 hover:text-gray-300'
              }`}
            >
              All Types
            </button>
            {allTypes.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                  selectedType === type 
                    ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]' 
                    : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModels.map(model => (
          <div key={model.id} className="glass p-6 rounded-[2rem] border border-white/5 hover:border-yellow-500/30 transition-all flex flex-col justify-between group relative overflow-hidden">
            {/* Success Overlay */}
            {model.operationStatus === 'success' && (
              <div className="absolute inset-0 z-50 bg-emerald-500/10 backdrop-blur-[2px] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                   <i className="fa-solid fa-check text-2xl text-black"></i>
                </div>
                <span className="mt-4 text-[10px] font-black uppercase text-emerald-400 tracking-[0.3em]">Operation Success</span>
              </div>
            )}
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                  <i className={`fa-solid ${model.format === 'GGUF' ? 'fa-box-open' : 'fa-cube'} text-gray-400`}></i>
                </div>
                <div className="flex flex-col items-end gap-2 text-[9px] font-black uppercase tracking-widest">
                  {model.isDownloaded ? (
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 text-green-500 rounded-full border border-green-500/20">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                      Provisioned
                    </div>
                  ) : model.downloadProgress !== undefined ? (
                    <div className="px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full border border-blue-500/20">
                      Syncing {Math.round(model.downloadProgress)}%
                    </div>
                  ) : null}

                  {model.isProvisioning && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-purple-500/10 text-purple-400 rounded-full border border-purple-500/20 animate-pulse">
                       Handshaking...
                    </div>
                  )}
                  
                  {model.isMappedToNPU && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full border border-blue-500/20">
                       Prototype Ready
                    </div>
                  )}
                </div>
              </div>
              
              <h4 className="font-black text-xl mb-1 text-white leading-tight flex items-center gap-2">
                {model.name}
                <div className="flex gap-1">
                  <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/10 text-gray-400 font-mono">
                    {model.format}
                  </span>
                  {model.source === 'openrouter' && (
                    <span className="text-[10px] bg-orange-600/20 text-orange-400 px-2 py-0.5 rounded border border-orange-500/20 font-black">
                      CLOUD
                    </span>
                  )}
                  {model.source === 'local' && (
                    <span className="text-[10px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-black">
                      LOCAL
                    </span>
                  )}
                </div>
              </h4>
              <p className="text-[10px] text-gray-500 font-mono mb-6 truncate">{model.repo}</p>
              
              <div className="flex gap-4 mb-4">
                 <div className="flex-1 space-y-1">
                   <p className="text-[8px] text-gray-500 uppercase font-black tracking-widest">Storage</p>
                   <p className="text-xs font-black text-gray-200">{model.size}</p>
                 </div>
                 <div className="flex-1 space-y-1">
                   <p className="text-[8px] text-gray-500 uppercase font-black tracking-widest">Quant</p>
                   <p className="text-xs font-black text-cyan-400/80">{model.quantization}</p>
                 </div>
                 <div className="flex-1 space-y-1">
                   <p className="text-[8px] text-gray-500 uppercase font-black tracking-widest">Format</p>
                   <p className="text-xs font-black text-white/60">{model.format}</p>
                 </div>
              </div>

              {model.agentCapabilities && (
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {model.agentCapabilities.map(cap => (
                    <span key={cap} className="text-[7px] font-black uppercase bg-white/5 border border-white/5 px-1.5 py-0.5 rounded text-gray-500">
                      {cap}
                    </span>
                  ))}
                </div>
              )}

              {(model.downloadProgress !== undefined && model.downloadProgress < 100) && (
                <div className="w-full bg-white/5 h-1 rounded-full mb-6 overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-300" 
                    style={{ width: `${model.downloadProgress}%` }}
                  ></div>
                </div>
              )}

              {(model.isProvisioning && model.provisioningProgress !== undefined) && (
                <div className="w-full bg-white/5 h-1 rounded-full mb-6 overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 transition-all duration-300" 
                    style={{ width: `${model.provisioningProgress}%` }}
                  ></div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 relative z-10">
              {model.isDownloaded ? (
                <>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => model.isMappedToNPU ? undefined : toggleNPU(model.id)}
                      disabled={model.isProvisioning || model.isEjecting || model.source !== 'local' || model.isMappedToNPU || model.isMappedToGPU}
                      className={`flex-1 py-3 rounded-2xl font-black text-[9px] uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 ${
                        model.isMappedToNPU 
                        ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 ring-1 ring-blue-400/50 cursor-default shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                        : (model.isProvisioning || model.isEjecting || model.source !== 'local' || model.isMappedToGPU) ? 'bg-black/40 text-gray-600 border-white/5 cursor-not-allowed opacity-40' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:border-blue-500/30 hover:text-blue-400'
                      }`}
                    >
                      {model.source !== 'local' ? (
                        <span className="flex items-center gap-1.5"><i className="fa-solid fa-cloud text-gray-600"></i> NOT LOCAL</span>
                      ) : model.isMappedToGPU ? (
                        <span className="flex items-center gap-1.5"><i className="fa-solid fa-ban text-gray-600"></i> GPU TAKEN</span>
                      ) : model.isMappedToNPU ? (
                        <span className="flex items-center gap-1.5"><i className="fa-solid fa-microchip text-blue-400"></i> NPU MAPPED</span>
                      ) : (
                        <span className="flex items-center gap-1.5"><i className="fa-solid fa-microchip opacity-50"></i> MAP TO NPU</span>
                      )}
                    </button>
                    {(model.source === 'local') ? (
                      <button 
                        onClick={() => model.isMappedToGPU ? undefined : toggleGPU(model.id)}
                        disabled={model.isProvisioning || model.isEjecting || model.isMappedToGPU || model.isMappedToNPU}
                        className={`flex-1 py-3 rounded-2xl font-black text-[9px] uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 ${
                          model.isMappedToGPU 
                          ? 'bg-orange-500/20 text-orange-400 border-orange-500/30 ring-1 ring-orange-400/50 cursor-default shadow-[0_0_15px_rgba(249,115,22,0.2)]' 
                          : (model.isProvisioning || model.isEjecting || model.isMappedToNPU) ? 'bg-black/40 text-gray-600 border-white/5 cursor-not-allowed opacity-40' : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:border-orange-500/30 hover:text-orange-400'
                        }`}
                      >
                        {model.isMappedToNPU ? (
                          <span className="flex items-center gap-1.5"><i className="fa-solid fa-ban text-gray-600"></i> NPU TAKEN</span>
                        ) : model.isMappedToGPU ? (
                          <span className="flex items-center gap-1.5"><i className="fa-solid fa-memory text-orange-400"></i> GPU MAPPED</span>
                        ) : (
                          <span className="flex items-center gap-1.5"><i className="fa-solid fa-memory opacity-50"></i> MAP TO GPU</span>
                        )}
                      </button>
                    ) : (
                      <button disabled className="flex-1 py-3 rounded-2xl font-black text-[9px] uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 bg-black/40 text-gray-600 border-white/5 cursor-not-allowed opacity-40">
                        <span className="flex items-center gap-1.5"><i className="fa-solid fa-cloud text-gray-600"></i> NOT LOCAL</span>
                      </button>
                    )}
                  </div>

                  {model.source === 'local' && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => ejectWeights(model.id)}
                        disabled={model.isProvisioning || model.isEjecting}
                        className={`w-full py-2.5 rounded-xl font-black text-[9px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 mt-1 ${
                          model.isEjecting ? 'text-gray-500 cursor-not-allowed' : 'text-red-500/40 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20'
                        }`}
                      >
                        {model.isEjecting && <i className="fa-solid fa-spinner animate-spin text-[8px]"></i>}
                        {model.isEjecting ? 'PURGING_CACHES...' : 'EJECT WEIGHTS'}
                      </button>
                      {(model.isMappedToNPU || model.isMappedToGPU) && (
                         <button 
                          onClick={() => {
                            if (model.isMappedToNPU) toggleNPU(model.id);
                            if (model.isMappedToGPU) toggleGPU(model.id);
                          }}
                          disabled={model.isProvisioning || model.isEjecting}
                          className="py-2.5 px-4 rounded-xl font-black text-[9px] uppercase tracking-[0.2em] transition-all flex items-center justify-center mt-1 text-gray-500 hover:bg-white/5 hover:text-white border border-transparent hover:border-white/10"
                          title="Unmap from hardware"
                         >
                           UNMAP
                         </button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <button 
                  onClick={() => startDownload(model.id)}
                  disabled={model.downloadProgress !== undefined}
                  className="w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] bg-blue-600 hover:bg-blue-500 text-white shadow-lg active:scale-95 disabled:opacity-50"
                >
                  {model.downloadProgress !== undefined ? 'Sycing Weights...' : 'Sync Weights'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
