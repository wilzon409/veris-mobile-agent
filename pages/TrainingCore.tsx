import React, { useState } from 'react';
import { motion } from 'motion/react';

export const TrainingCore: React.FC = () => {
  const [isInjecting, setIsInjecting] = useState(false);
  const [progress, setProgress] = useState(0);

  const startInjection = () => {
    setIsInjecting(true);
    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setTimeout(() => setIsInjecting(false), 1000);
      }
    }, 50);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-24">
      <div className="flex justify-between items-end border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase mb-2">Neural Training Core</h1>
          <p className="text-gray-500 text-xs font-black uppercase tracking-[0.3em]">Synaptic Knowledge Injection // Sector Alpha</p>
        </div>
        <div className="flex gap-4">
           <button 
            onClick={startInjection}
            disabled={isInjecting}
            className="group relative px-8 py-4 bg-cyan-500 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(34,211,238,0.3)] transition-all active:scale-95 disabled:opacity-50"
           >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative text-black font-black uppercase text-sm tracking-widest">Super-Charge Agents</span>
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Training Data Enclave */}
        <section className="glass rounded-[2.5rem] p-8 border border-white/5 space-y-8 bg-gradient-to-br from-cyan-500/[0.03] to-transparent">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/20">
               <i className="fa-solid fa-database text-cyan-400"></i>
            </div>
            <div>
               <h3 className="text-sm font-black uppercase tracking-widest text-white leading-none mb-1">Knowledge Enclaves</h3>
               <p className="text-[9px] text-gray-500 uppercase font-black">Active Context Pools for Inference</p>
            </div>
          </div>

          <div className="space-y-4">
             {[
               { name: 'System Heuristics v4', size: '450K Tokens', type: 'Efficiency', active: true },
               { name: 'Logic Synthesis Patterns', size: '1.2M Tokens', type: 'Reasoning', active: true },
               { name: 'Prototype Protocols', size: '800K Tokens', type: 'Resilience', active: false },
               { name: 'Multimodal Spatial Data', size: '2.5M Tokens', type: 'Vision', active: false },
             ].map((pool, i) => (
               <div key={i} className="flex justify-between items-center p-4 rounded-2xl bg-white/2 border border-white/5 group hover:border-cyan-500/30 transition-all">
                  <div>
                    <h4 className="text-[11px] font-black text-white uppercase mb-1">{pool.name}</h4>
                    <span className="text-[9px] text-gray-600 font-bold tracking-widest uppercase">{pool.size} // {pool.type}</span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${pool.active ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'bg-gray-700'}`}></div>
               </div>
             ))}
          </div>

          <div className="pt-6 border-t border-white/5 space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Fine-Tuning Loop</span>
                <span className="text-[10px] font-bold text-cyan-400">BATCH_300</span>
             </div>
             <p className="text-[9px] text-gray-500 leading-relaxed font-medium">
               Autonomous fine-tuning cycle optimizing current agents for local hardware sharding.
             </p>
             <div className="flex gap-2">
                <div className="flex-1 h-1 bg-cyan-500/40 rounded-full"></div>
                <div className="flex-1 h-1 bg-cyan-500/40 rounded-full"></div>
                <div className="flex-1 h-1 bg-gray-800 rounded-full"></div>
             </div>
          </div>
        </section>

        {/* Efficiency & Healing Optimization */}
        <section className="space-y-8">
           <div className="glass rounded-[2.5rem] p-8 border border-white/5 bg-gradient-to-br from-emerald-500/[0.03] to-transparent">
              <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Heal & Efficiency Params</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Qdrant Speed: 0.04ms</span>
                    <i className="fa-solid fa-bolt-lightning text-cyan-400 text-xs animate-pulse"></i>
                  </div>
              </div>
              
              <div className="space-y-6">
                 {[
                   { label: 'Weight Preservation', val: 98, color: 'emerald' },
                   { label: 'Attention Density', val: 82, color: 'cyan' },
                   { label: 'Latency Compression', val: 95, color: 'blue' },
                 ].map((s, i) => (
                   <div key={i} className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                        <span className="text-gray-500">{s.label}</span>
                        <span className="text-white">{s.val}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className={`h-full bg-${s.color}-500`} style={{ width: `${s.val}%` }}></div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="glass rounded-[2.5rem] p-8 border border-white/5 bg-orange-500/[0.02]">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 mb-4">Injection Status</h3>
              {isInjecting ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black text-orange-400 animate-pulse">STREAMING HEURISTICS...</span>
                    <span className="text-xs font-black text-white">{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 transition-all duration-100" style={{ width: `${progress}%` }}></div>
                  </div>
                  <p className="text-[9px] text-gray-500 font-mono italic leading-relaxed">
                    [KRNL] Injecting epoch_v3_optimized_weights into local Shard_01...
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-white/5 rounded-2xl">
                   <span className="text-[10px] font-black text-gray-700 uppercase tracking-widest">Bridge Idle</span>
                </div>
              )}
           </div>
        </section>
      </div>

      {/* Synaptic Self-Reflection Monitoring */}
      <section className="glass rounded-[2.5rem] p-8 border border-white/5 bg-gradient-to-r from-purple-500/[0.05] to-transparent">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center border border-purple-500/20">
               <i className="fa-solid fa-brain text-purple-400"></i>
            </div>
            <div>
               <h3 className="text-sm font-black uppercase tracking-widest text-white leading-none mb-1">Synaptic Self-Reflection</h3>
               <p className="text-[9px] text-gray-500 uppercase font-black">Autonomous Cognitive Alignment</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
               <span className="block text-[8px] text-gray-600 font-black uppercase mb-1">Mirroring Depth</span>
               <span className="text-xs font-black text-purple-400 tracking-widest">LAYER_7</span>
            </div>
            <div className="h-8 w-[1px] bg-white/5"></div>
            <div className="text-right">
               <span className="block text-[8px] text-gray-600 font-black uppercase mb-1">Status</span>
               <span className="text-xs font-black text-emerald-400 tracking-widest">ALIGNING</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           {['Planner', 'Coder', 'Analyst', 'Critic'].map((agent, i) => (
             <div key={i} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-purple-500/30 transition-all">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{agent}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_5px_rgba(52,211,153,0.5)]"></div>
                </div>
                <div className="space-y-4">
                   <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-400" style={{ width: `${Math.random() * 40 + 60}%` }}></div>
                   </div>
                   <p className="text-[8px] text-gray-600 font-mono italic leading-relaxed">
                     Reflecting on context_v4.2... Synthesis delta: 0.00{Math.floor(Math.random() * 9)}...
                   </p>
                </div>
             </div>
           ))}
        </div>
      </section>

      {/* Intelligence Heuristics Feed */}
      <section className="glass rounded-[2.5rem] p-10 border border-white/5">
        <h3 className="text-sm font-black uppercase tracking-[0.3em] text-white mb-8">Agent Efficiency Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
           <div className="space-y-3">
              <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Prototype Log</span>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                Detected 0.04% SNR drift in Planner Agent. Automated re-quantization sub-routine scheduled for IDLE state.
              </p>
           </div>
           <div className="space-y-3 border-x border-white/5 px-10">
              <span className="text-[9px] font-black text-purple-400 uppercase tracking-widest">Optimization Loop</span>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                Batch_300 synthesis cycle complete. +42 heuristics shared across active Swarm nodes. Consensus delta: 0.002.
              </p>
           </div>
           <div className="space-y-3">
              <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Swarm Cohesion</span>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                Agent synchronization verified across 8 nodes. Qdrant vector bridge latency: 0.04ms. Optimal performance.
              </p>
           </div>
        </div>
      </section>
    </div>
  );
};
