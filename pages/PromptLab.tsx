
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { orchestrator } from '../services/orchestrator';
import { ModelTask } from '../types';

interface PromptLabProps {
  gpuAcceleration: boolean;
}

export const PromptLab: React.FC<PromptLabProps> = ({ gpuAcceleration }) => {
  const [systemPrompt, setSystemPrompt] = useState("You are the Veris Phone OS Orchestrator. Privacy-first, local-primary. Operating in local NPU environment.");
  const [userPrompt, setUserPrompt] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [npuThreads, setNpuThreads] = useState(8);
  const [shardDepth, setShardDepth] = useState(32);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<{ text: string; thought?: string; task: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'prompt' | 'parameters' | 'history'>('prompt');

  const presets = [
    {
      id: 'creative',
      name: 'Creative Synthesis',
      icon: 'fa-wand-magic-sparkles',
      system: 'You are a highly creative neural synthesizer. Prioritize divergent thought paths and high-entropy linguistic reconstruction.',
      temp: 1.2,
      topP: 0.95,
      threads: 4,
      depth: 24
    },
    {
      id: 'analyst',
      name: 'Technical Analyst',
      icon: 'fa-microscope',
      system: 'You are a precise technical analyst. Minimize stochastic noise. Prioritize logical consistency and step-by-step verification.',
      temp: 0.2,
      topP: 0.8,
      threads: 12,
      depth: 64
    },
    {
      id: 'kernel',
      name: 'Kernel Specialist',
      icon: 'fa-terminal',
      system: 'You are a low-level Veris Kernel specialist. Optimized for local hardware bridge debugging and NPU-direct logic sharding.',
      temp: 0.5,
      topP: 0.9,
      threads: 16,
      depth: 48
    }
  ];

  const applyPreset = (p: typeof presets[0]) => {
    setSystemPrompt(p.system);
    setTemperature(p.temp);
    setTopP(p.topP);
    setNpuThreads(p.threads);
    setShardDepth(p.depth);
  };

  const handleRun = async () => {
    setIsRunning(true);
    setResult(null);

    // Simulated delay for "Local NPU Inference"
    await new Promise(resolve => setTimeout(resolve, 1500));

    // We use the orchestrator to simulate, but we'll show how the parameters "affect" it
    try {
      const task = ModelTask.CHAT;
      // In a real scenario, we'd pass systemPrompt and params to orchestrator.
      // Here we simulate the effect.
      
      let thought = `[LAB DEBUG]: System Prompt injected into NPU context.\n[THREADS]: ${npuThreads} active cores.\n[DEPTH]: ${shardDepth} layers sharding.\n[SAMPLING]: Temp ${temperature}, Top-P ${topP}.`;
      let text = `[PREVIEW OUTPUT]\n\nBased on the system instructions provided, I am operating as ${systemPrompt.split('.')[0]}.\n\nYour request "${userPrompt}" has been processed through the local sharding bridge. Logic integrity is stable.`;

      if (userPrompt.toLowerCase().includes("code")) {
         text = "```javascript\n// Optimized for " + npuThreads + " cores\nconst result = shardedInference(\"" + userPrompt + "\");\n```";
      }

      setResult({ 
        text, 
        thought: `[LAB DEBUG]: System Prompt injected into ${gpuAcceleration ? 'WebGPU' : 'NPU'} context.\n[PARALLELISM]: ${npuThreads} ${gpuAcceleration ? 'Shader Cores' : 'active cores'}.\n[DEPTH]: ${shardDepth} layers sharding.\n[SAMPLING]: Temp ${temperature}, Top-P ${topP}.`, 
        task: gpuAcceleration ? "WebGPU Shard (Llama-3.2)" : "Local Shard (Llama-3.2)" 
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase">Prompt Lab</h1>
          <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-[0.3em] mt-1">Neural Playground & Heuristic Debugger</p>
        </div>
        <div className="flex gap-2">
          {['prompt', 'parameters', 'history'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(34,211,238,0.4)]' : 'bg-white/5 text-gray-500 hover:bg-white/10'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Left Control Panel */}
        <div className="w-1/2 flex flex-col gap-4 overflow-auto pr-2 custom-scrollbar">
          {activeTab === 'prompt' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Neural Personalities</label>
                <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
                  {presets.map(p => (
                    <button 
                      key={p.id}
                      onClick={() => applyPreset(p)}
                      className="flex-shrink-0 px-4 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 hover:bg-white/10 hover:border-cyan-500/50 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center group-hover:bg-cyan-500 transition-colors">
                        <i className={`fa-solid ${p.icon} text-[12px] text-cyan-400 group-hover:text-black`}></i>
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] font-black text-white whitespace-nowrap">{p.name}</p>
                        <p className="text-[7px] text-gray-500 font-bold uppercase tracking-widest">Load Architecture</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-500 flex justify-between">
                  System Instruction 
                  <span className="text-cyan-400">Context Bridge</span>
                </label>
                <textarea 
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full h-40 bg-black/40 border border-white/10 rounded-2xl p-4 text-xs text-gray-300 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none font-mono"
                  placeholder="Define model behavior..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Input Prompt</label>
                <div className="relative">
                  <textarea 
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                    className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 text-xs text-gray-300 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none"
                    placeholder="Enter experimental prompt..."
                  />
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <button className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-colors">
                      <i className="fa-solid fa-microphone text-[10px]"></i>
                    </button>
                    <button className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-colors">
                      <i className="fa-solid fa-paperclip text-[10px]"></i>
                    </button>
                  </div>
                </div>
              </div>

          <button 
                onClick={handleRun}
                disabled={isRunning || !userPrompt.trim()}
                className={`w-full py-4 ${gpuAcceleration ? 'bg-orange-600 hover:bg-orange-500' : 'bg-cyan-600 hover:bg-cyan-500'} disabled:opacity-50 text-black font-black uppercase tracking-[0.3em] rounded-2xl shadow-xl transition-all relative overflow-hidden group`}
              >
                {isRunning ? (
                  <span className="flex items-center justify-center gap-3">
                    <i className="fa-solid fa-circle-notch animate-spin"></i>
                    {gpuAcceleration ? 'Dispatching WebGPU Kernels...' : 'Executing Neural Shards...'}
                  </span>
                ) : (
                  <>
                    <span className="relative z-10">Run {gpuAcceleration ? 'GPU' : 'Local'} Inference</span>
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'parameters' && (
            <div className="space-y-8 p-6 glass rounded-3xl border border-white/5">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white">Temperature</label>
                  <span className="text-[10px] font-mono text-cyan-400">{temperature}</span>
                </div>
                <input 
                  type="range" min="0" max="2" step="0.1" 
                  value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
                <p className="text-[8px] text-gray-600 uppercase tracking-widest">Controls stochastic sharding entropy.</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white">Top P</label>
                  <span className="text-[10px] font-mono text-cyan-400">{topP}</span>
                </div>
                <input 
                  type="range" min="0" max="1" step="0.05" 
                  value={topP} onChange={(e) => setTopP(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
                <p className="text-[8px] text-gray-600 uppercase tracking-widest">Nucleus sampling threshold for expert tokens.</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white">NPU Threads</label>
                  <span className="text-[10px] font-mono text-cyan-400">{npuThreads}vCores</span>
                </div>
                <input 
                  type="range" min="1" max="16" step="1" 
                  value={npuThreads} onChange={(e) => setNpuThreads(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
                <p className="text-[8px] text-gray-600 uppercase tracking-widest">Hardware parallelism distribution.</p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white">Shard Depth</label>
                  <span className="text-[10px] font-mono text-cyan-400">{shardDepth} layers</span>
                </div>
                <input 
                  type="range" min="8" max="96" step="8" 
                  value={shardDepth} onChange={(e) => setShardDepth(parseInt(e.target.value))}
                  className="w-full accent-cyan-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
                <p className="text-[8px] text-gray-600 uppercase tracking-widest">Depth of synaptic reconstruction layers.</p>
              </div>
            </div>
          )}
          
          {activeTab === 'history' && (
            <div className="flex flex-col items-center justify-center h-full text-gray-600 space-y-4">
               <i className="fa-solid fa-clock-rotate-left text-3xl opacity-20"></i>
               <p className="text-[10px] font-black uppercase tracking-widest">No local lab history found.</p>
            </div>
          )}
        </div>

        {/* Right Output Panel */}
        <div className="w-1/2 h-full flex flex-col gap-4 overflow-hidden">
          <div className="flex-1 bg-black/60 rounded-3xl border border-white/5 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-[9px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>
                Neural Output
              </h3>
              {result && <span className="text-[8px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded leading-none">{result.task}</span>}
            </div>
            
            <div className="flex-1 p-6 overflow-auto custom-scrollbar font-mono text-xs leading-relaxed">
              <AnimatePresence mode="wait">
                {isRunning ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-4"
                  >
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="h-4 bg-white/5 rounded animate-pulse" style={{ width: `${Math.random() * 60 + 40}%`, animationDelay: `${i * 0.1}s` }}></div>
                    ))}
                  </motion.div>
                ) : result ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    {result.thought && (
                      <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                        <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-2 italic">Internal Monologue</p>
                        <p className="text-gray-500 whitespace-pre-wrap">{result.thought}</p>
                      </div>
                    )}
                    <div className="p-2">
                      <p className="text-gray-200 whitespace-pre-wrap">{result.text}</p>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-700 animate-pulse">
                    <i className="fa-solid fa-microchip text-4xl mb-6 opacity-30"></i>
                    <p className="text-[10px] uppercase font-black tracking-[0.4em]">Awaiting Simulation Request</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="p-4 glass rounded-3xl border border-white/5 flex gap-6 items-center">
             <div className="flex-1">
                <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">{gpuAcceleration ? 'GPU' : 'NPU'} Thermal Status</p>
                <div className="flex items-center gap-2">
                   <div className={`w-1.5 h-1.5 rounded-full ${gpuAcceleration ? 'bg-orange-400' : 'bg-emerald-400'}`}></div>
                   <span className="text-[12px] font-black text-white">{gpuAcceleration ? '38°C' : '32°C'} <span className="text-gray-600 font-normal leading-none ml-1">- {gpuAcceleration ? 'LOAD' : 'OPTIMAL'}</span></span>
                </div>
             </div>
             <div className="w-px h-8 bg-white/10"></div>
             <div className="flex-1">
                <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Synaptic Accuracy</p>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]"></div>
                   <span className="text-[12px] font-black text-white">99.8%</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
