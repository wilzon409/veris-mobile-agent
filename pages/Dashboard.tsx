import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { memoryService } from '../services/memory/VerisMemoryService';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { CognitionEvent, AgentMetric, HFModel } from '../types';

export const Dashboard: React.FC<{ displayMode?: 'folded' | 'unfolded', isSplitView?: boolean }> = ({ 
  displayMode = 'unfolded',
  isSplitView = false
}) => {
  const [cognition, setCognition] = useState<CognitionEvent[]>([]);
  const [metrics, setMetrics] = useState<AgentMetric[]>([
    { name: 'Planner Agent', value: 92, history: [40, 60, 55, 80, 92] },
    { name: 'Coder Agent', value: 96, history: [70, 75, 80, 90, 96] },
    { name: 'Analyst Agent', value: 89, history: [50, 55, 70, 85, 89] },
    { name: 'Critic Agent', value: 91, history: [60, 65, 75, 85, 91] },
  ]);
  const [models, setModels] = useState<HFModel[]>([]);
  const [memCount, setMemCount] = useState(0);
  const [vaultLocked, setVaultLocked] = useState(false);
  const [providerMode, setProviderMode] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const registry = JSON.parse(localStorage.getItem('veris_registry') || '[]');
      setModels(registry.slice(0, 5));

      const allMemories = await memoryService.listMemories();
      const locked = memoryService.isVaultLocked();
      
      setMemCount(allMemories.length);
      setVaultLocked(locked);
      setProviderMode(localStorage.getItem('veris_web_provider') || 'PROTOTYPE_SIM');

      const events: CognitionEvent[] = [
        { id: '1', timestamp: '12:45:11', event: `System boot verified`, status: 'success' },
        { id: '2', timestamp: '12:45:12', event: `Vault state: ${locked ? 'LOCKED' : 'UNLOCKED'}`, status: 'info' },
        { id: '3', timestamp: '12:45:13', event: 'Models initialized', status: 'info' },
      ];
      setCognition(events);
    };
    fetchData();
  }, []);

  const isFolded = displayMode === 'folded';

  return (
    <div className={`space-y-6 h-full flex flex-col animate-in fade-in duration-700 ${isFolded ? 'pb-32 px-4 pt-6' : 'pb-8'} overflow-y-auto custom-scrollbar`}>
      {/* Top Header Metrics */}
      <div className={`flex ${isFolded ? 'flex-col gap-6' : 'justify-between items-start'}`}>
        <div className="flex items-center gap-4">
           <div className="w-1.5 h-4 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]"></div>
           <div>
              <h1 className="text-xl font-black text-white flex items-center gap-2">
                VERIS CORE <span className="text-gray-600 font-mono font-medium">//</span> <span className="text-cyan-400">ACTIVE</span>
              </h1>
              <p className="text-[9px] text-gray-500 uppercase tracking-[0.2em] font-black">System Status</p>
           </div>
        </div>
        
        <div className={`flex items-center ${isFolded ? 'flex-wrap pb-2 gap-4 w-full no-scrollbar' : 'gap-12'}`}>
            {[
              { label: 'Health', val: '100%', color: 'text-green-500' },
              { label: 'Provider', val: providerMode.replace('_', ' ').toUpperCase(), color: 'text-cyan-400' },
              { label: 'Vault', val: vaultLocked ? 'LOCKED' : 'UNLOCKED', color: vaultLocked ? 'text-emerald-400' : 'text-red-400' },
              { label: 'Memories', val: memCount.toString(), color: 'text-blue-400' },
            ].map((s, i) => (
              <div key={i} className={`flex flex-col items-start ${isFolded ? 'min-w-[45%]' : 'border-l border-white/5 pl-6 first:border-none first:pl-0 min-w-fit'}`}>
                <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest leading-none mb-1">{s.label}</span>
                <span className={`text-sm font-black ${s.color}`}>{s.val}</span>
              </div>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1 min-h-[300px]">
        {/* Cognition Stream / Recent Actions */}
        <div className={`${isFolded ? 'col-span-12' : isSplitView ? 'col-span-12' : 'col-span-12 lg:col-span-8'} glass rounded-[2.5rem] p-8 border border-white/5 flex flex-col bg-black/20`}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Recent Actions / Sync Logs</h3>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
              <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">Live</span>
            </div>
          </div>
          
          <div className="flex-1 space-y-5 overflow-y-auto pr-2 custom-scrollbar">
            {cognition.map((c) => (
              <div key={c.id} className="flex gap-5 group items-start">
                <span className="text-[9px] font-mono text-gray-600 font-black pt-0.5">{c.timestamp}</span>
                <div className="flex-1">
                  <p className="text-[12px] leading-relaxed text-gray-400 group-hover:text-white transition-colors">
                    {c.event}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Model Status */}
        <div className={`${isFolded ? 'col-span-12' : isSplitView ? 'col-span-12' : 'col-span-12 lg:col-span-4'} glass rounded-[2.5rem] p-6 border border-white/5 bg-black/10 flex flex-col`}>
           <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 mb-5">Model Status</h3>
           <div className="space-y-4 flex-1 overflow-y-auto">
              {models.length === 0 ? (
                <p className="text-xs text-gray-500">No models found in registry</p>
              ) : models.map((m) => (
                <div key={m.id} className="flex justify-between items-center group cursor-pointer border-b border-white/5 pb-3 last:border-0 hover:bg-white/5 p-2 rounded-xl transition-all">
                  <div className="flex items-center gap-3">
                     <i className={`fa-solid fa-cube text-xs ${m.isDownloaded ? 'text-cyan-400' : 'text-gray-600'}`}></i>
                     <span className="text-[10px] text-gray-400 font-bold group-hover:text-white transition-colors truncate max-w-[120px]">{m.name}</span>
                  </div>
                  <span className={`text-[8px] border px-2 py-0.5 rounded font-black tracking-widest uppercase ${m.isDownloaded ? 'border-cyan-400/20 text-cyan-400' : 'border-gray-500/20 text-gray-500'}`}>
                    {m.isDownloaded ? 'Ready' : 'Pending'}
                  </span>
                </div>
              ))}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 min-h-[220px]">
         {/* Agent Chart */}
         <div className={`${isFolded ? 'col-span-12 h-[260px]' : 'col-span-12 lg:col-span-4'} glass rounded-[2.5rem] p-6 border border-white/5 flex flex-col`}>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 mb-2">Agent Confidence</h3>
            <div className="flex-1 w-full min-h-[160px] relative">
              <div className="absolute inset-0">
                <ResponsiveContainer width={isFolded ? "100%" : "100%"} height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius={isFolded ? "50%" : "60%"} data={metrics.map((m, i) => ({
                    name: m.name.replace(' Agent', ''),
                    Current: m.value,
                    id: i
                  }))}>
                    <PolarGrid stroke="rgba(255,255,255,0.05)" />
                    <PolarAngleAxis 
                      dataKey="name" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 8, fontWeight: 900, textTransform: 'uppercase' }} 
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar dataKey="Current" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
         </div>

         {/* System Consol */}
         <div className={`${isFolded ? 'col-span-12 h-[200px]' : 'col-span-12 lg:col-span-8'} glass rounded-[2.5rem] p-0 border border-white/5 overflow-hidden flex flex-col bg-black/40`}>
            <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600">System Consol</h3>
            </div>
            <div className="p-6 font-mono text-[10px] text-cyan-400/80 space-y-2 flex-1 min-h-[140px] overflow-y-auto custom-scrollbar">
               <p><span className="text-gray-600">[sys]</span> Veris OS initializing...</p>
               <p><span className="text-gray-600">[sys]</span> Local layout adjustments complete.</p>
               {models.length > 0 && <p><span className="text-gray-600">[sys]</span> Loaded '{models[0].name}' capabilities.</p>}
               <div className="flex items-center gap-2 mt-4">
                 <span className="animate-pulse bg-cyan-400 w-1.5 h-3"></span>
                 <span className="text-gray-600 uppercase font-black text-[9px] tracking-widest">Idle</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
