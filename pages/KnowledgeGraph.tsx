import React, { useState, useEffect } from 'react';

export const KnowledgeGraph: React.FC = () => {
  const [indexCount, setIndexCount] = useState(824400);
  const [activeNodes, setActiveNodes] = useState(142);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndexCount(prev => Math.min(prev + Math.floor(Math.random() * 1000), 1200000));
      setActiveNodes(prev => Math.floor(Math.random() * 20) + 130);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const progress = (indexCount / 1200000) * 100;

  return (
    <div className="h-full flex flex-col p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase mb-2">Neural Knowledge Graph</h1>
          <div className="flex items-center gap-4">
             <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em]">Semantic Mapping // 1.2M Relationships</p>
             <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-[8px] text-cyan-400 font-black uppercase">Resilience Patch Alpha</span>
          </div>
        </div>
        <div className="flex gap-8">
           <div className="flex flex-col items-end">
              <span className="text-[8px] text-gray-600 font-black uppercase mb-1">Active Clusters</span>
              <span className="text-xl font-black text-white">{activeNodes}</span>
           </div>
           <div className="flex flex-col items-end border-l border-white/5 pl-8">
              <span className="text-[8px] text-gray-600 font-black uppercase mb-1">Indexing Progress</span>
              <span className="text-xl font-black text-cyan-400">{progress.toFixed(1)}%</span>
           </div>
        </div>
      </div>
      
      <div className="flex-1 glass rounded-[3rem] border border-white/5 relative overflow-hidden flex flex-col bg-black/40">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
           <svg className="w-full h-full" viewBox="0 0 1000 1000">
              {Array.from({length: 40}).map((_, i) => (
                 <circle 
                   key={`node-${i}`} 
                   cx={Math.random() * 1000} 
                   cy={Math.random() * 1000} 
                   r={Math.random() * 4 + 1} 
                   fill={i % 3 === 0 ? "white" : "cyan"} 
                   className={i % 2 === 0 ? "animate-pulse" : ""} 
                   style={{ animationDelay: `${Math.random() * 2}s` }}
                 />
              ))}
              {Array.from({length: 30}).map((_, i) => (
                 <line 
                   key={`edge-${i}`} 
                   x1={Math.random() * 1000} 
                   y1={Math.random() * 1000} 
                   x2={Math.random() * 1000} 
                   y2={Math.random() * 1000} 
                   stroke="cyan" 
                   strokeWidth="0.2" 
                   strokeDasharray="2 4"
                   className="opacity-30"
                 />
              ))}
           </svg>
        </div>
        
        <div className="flex-1 flex items-center justify-center relative z-10">
           <div className="text-center space-y-6 max-w-md p-10">
              <div className="w-24 h-24 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(34,211,238,0.15)] relative">
                 <i className={`fa-solid fa-diagram-project text-4xl text-cyan-400 ${progress < 100 ? 'animate-pulse' : ''}`}></i>
                 <div className="absolute inset-0 rounded-full border border-cyan-500/20 animate-ping"></div>
              </div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">Interactive Mapping Offline</h2>
              <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest leading-relaxed opacity-60">
                The Knowledge Graph is being re-indexed as part of the Phase 3 Resilience Patch. Performance indexing of 1.2M semantic triples in progress.
              </p>
              
              <div className="pt-6">
                <button 
                  onClick={() => setIndexCount(824400)}
                  className="px-6 py-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:bg-cyan-500 hover:text-black transition-all group"
                >
                  <i className="fa-solid fa-sync mr-2 group-hover:rotate-180 transition-transform duration-700"></i>
                  Force Neural Re-Sync
                </button>
              </div>

              <div className="space-y-4 pt-8">
                 <div className="flex justify-between text-[8px] font-black uppercase text-cyan-400/60">
                    <span>Sharding triples: {indexCount.toLocaleString()} / 1,200,000</span>
                    <span>Consensus Fixed</span>
                 </div>
                 <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-400 transition-all duration-1000" 
                      style={{ width: `${progress}%` }}
                    ></div>
                 </div>
              </div>
           </div>
        </div>

        <div className="p-8 border-t border-white/5 grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white/[0.02]">
           {[
             { label: 'Relational Tensors', val: '5.2GB', detail: 'Local Vault' },
             { label: 'Query Latency', val: '0.4ms', detail: 'NPU Optimized' },
             { label: 'Logic Shards', val: '12,408', detail: 'Distributed' },
             { label: 'Integrity', val: '99.98%', detail: 'Verified' }
           ].map(stat => (
             <div key={stat.label} className="space-y-1">
                <span className="text-[7px] text-gray-600 font-black uppercase tracking-widest">{stat.label}</span>
                <div className="flex items-center gap-2">
                   <span className="text-sm font-black text-white">{stat.val}</span>
                   <span className="text-[8px] text-cyan-500/50 uppercase font-bold">{stat.detail}</span>
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};
