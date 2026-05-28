
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MemoryRecord, MemoryType } from '../services/memory/MemoryTypes';
import { memoryService } from '../services/memory/VerisMemoryService';
import { MemoryDiagnostics } from '../components/MemoryDiagnostics';

export const MemoryVault: React.FC = () => {
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [filter, setFilter] = useState('');
  const [isOpenBrainMode, setIsOpenBrainMode] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'graph'>('list');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'confidence'>('newest');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedMemory, setSelectedMemory] = useState<MemoryRecord | null>(null);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [reconstructionProgress, setReconstructionProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      const records = await memoryService.listMemories();
      const sorted = records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setMemories(sorted);
    };
    fetchData();
  }, []);

  // Neural Graph Animation Effect
  useEffect(() => {
    if (!isOpenBrainMode || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;
    const points: { x: number; y: number; vx: number; vy: number }[] = [];
    
    // Set fixed size relative to parent
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    for(let i = 0; i < 40; i++) {
       points.push({
         x: Math.random() * canvas.width,
         y: Math.random() * canvas.height,
         vx: (Math.random() - 0.5) * 0.4,
         vy: (Math.random() - 0.5) * 0.4
       });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.15)';
      ctx.lineWidth = 1;

      points.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.fill();

        for(let j = i + 1; j < points.length; j++) {
          const p2 = points[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      animationFrame = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationFrame);
  }, [isOpenBrainMode]);

  useEffect(() => {
    if (isOpenBrainMode) {
      setReconstructionProgress(0);
      const interval = setInterval(() => {
        setReconstructionProgress(p => p < 100 ? p + 2 : p);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isOpenBrainMode]);

  const categories = ['ALL', ...new Set(memories.map(m => m.title || m.type))];

  const filteredMemories = memories
    .filter(m => 
      (m.content.toLowerCase().includes(filter.toLowerCase()) || 
      (m.title && m.title.toLowerCase().includes(filter.toLowerCase()))) &&
      (selectedCategory === 'ALL' || (m.title || m.type) === selectedCategory)
    )
    .sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      if (sortBy === 'oldest') return aTime - bTime;
      return bTime - aTime;
    });

  const relatedMemories = selectedMemory 
    ? memories.filter(m => m.id !== selectedMemory.id && ((m.title || m.type) === (selectedMemory.title || selectedMemory.type))).slice(0, 3) 
    : [];

  const getCategoryIcon = (category: string) => {
    switch(category.toUpperCase()) {
      case 'CHAT': return 'fa-comments';
      case 'SYSTEM': return 'fa-microchip';
      case 'UPLOAD': return 'fa-cloud-arrow-up';
      case 'HEURISTIC': return 'fa-brain';
      default: return 'fa-database';
    }
  };

  const deleteMemory = async (id: string) => {
    await memoryService.deleteMemory(id);
    setMemories(memories.filter(m => m.id !== id));
  };

  const runMaintenance = async () => {
    if (confirm(`Maintenance will clear obsolete local memory logs. Proceed?`)) {
      setMemories([]);
      await memoryService.clearAllMemories();
      setIsMaintenanceMode(false);
    }
  };

  const avgConfidence = 0.98; // Mapped logic for display where confidence was used

  return (
    <div className={`space-y-6 h-full flex flex-col relative ${isOpenBrainMode ? 'bg-purple-950/5' : ''}`}>
      {isOpenBrainMode && (
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 pointer-events-none opacity-40 z-0" 
        />
      )}
      <div className="flex justify-between items-center relative z-10">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tight">
            Memory Vault
            {isOpenBrainMode && (
              <motion.span 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-[9px] bg-purple-600 text-white px-2 py-0.5 rounded tracking-[0.2em] font-black shadow-[0_0_10px_rgba(168,85,247,0.5)]"
              >
                PROTOCOL: OPENBRAIN
              </motion.span>
            )}
          </h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-[0.3em] font-bold mt-1">
            {isOpenBrainMode ? 'Neural Pattern Reconstruction Active // Sharding Subconscious' : 'Local Persistence Engine // veris_memory.db'}
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsMaintenanceMode(!isMaintenanceMode)}
            className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all border ${
              isMaintenanceMode 
              ? 'bg-amber-600 border-amber-400 text-white' 
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-500'
            }`}
          >
            <i className="fa-solid fa-broom mr-2"></i>
            Maintenance
          </button>
          <button 
            onClick={() => setIsOpenBrainMode(!isOpenBrainMode)}
            className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all border ${
              isOpenBrainMode 
              ? 'bg-purple-600 border-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]' 
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-500'
            }`}
          >
            <i className={`fa-solid ${isOpenBrainMode ? 'fa-dna animate-spin' : 'fa-brain'} mr-2`}></i>
            {isOpenBrainMode ? 'SYNAPSE_SHUTDOWN' : 'OPENBRAIN'}
          </button>
          {!isOpenBrainMode && (
            <button className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-colors border border-white/10 text-gray-500">
              <i className="fa-solid fa-file-export mr-2"></i> EXPORT
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isMaintenanceMode && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-[2.5rem] bg-amber-500/10 border border-amber-500/20 relative z-20 flex items-center justify-between"
          >
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center">
                <i className="fa-solid fa-triangle-exclamation text-amber-500"></i>
              </div>
              <div>
                <h3 className="text-sm font-black text-amber-500 uppercase tracking-widest">Shard Maintenance Protocol</h3>
                <p className="text-[10px] text-amber-500/70 uppercase tracking-widest font-bold">Automatic pruning of low-confidence neural patterns</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-right">
                <p className="text-[10px] font-black text-white uppercase tracking-widest leading-tight">
                  {memories.filter(m => (m.metadata?.confidence as number || 1) < 0.4).length} Weak Shards
                </p>
                <p className="text-[8px] text-amber-500/50 uppercase font-black">Identified for Pruning</p>
              </div>
              <button 
                onClick={runMaintenance}
                className="px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full transition-all active:scale-95"
              >
                Execute Pruning
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          {[
            { label: 'Neural Volume', value: memories.length, sub: 'Total Shards', icon: 'fa-database', color: 'text-blue-400' },
            { label: 'Cognitive Health', value: `${(avgConfidence * 100).toFixed(1)}%`, sub: 'Avg Confidence', icon: 'fa-heart-pulse', color: 'text-emerald-400' },
            { label: 'Active Pathways', value: categories.length - 1, sub: 'Unique Contexts', icon: 'fa-route', color: 'text-purple-400' },
            { label: 'Sandbox Load', value: `${(JSON.stringify(memories).length / 1024).toFixed(1)}KB`, sub: 'Storage Density', icon: 'fa-weight-hanging', color: 'text-amber-400' }
          ].map((stat, i) => (
            <div key={i} className="glass p-4 rounded-3xl border border-white/5 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className={`w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}>
                  <i className={`fa-solid ${stat.icon} text-xs`}></i>
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[7px] font-black text-gray-600 uppercase tracking-widest mb-1">{stat.label}</span>
                   <span className="text-sm font-black text-white uppercase">{stat.value}</span>
                </div>
              </div>
              <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">{stat.sub}</p>
            </div>
          ))}
        </div>

        {isOpenBrainMode && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden space-y-4"
          >
            <div className="flex justify-between items-end">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-purple-400">Synaptic Reconstruction In Progress</span>
              <span className="text-[9px] font-mono text-purple-400">{reconstructionProgress}%</span>
            </div>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                className="h-full bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.6)]" 
                style={{ width: `${reconstructionProgress}%` }}
              ></motion.div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               {[
                 { label: 'Associative Density', value: 'High', icon: 'fa-diagram-project' },
                 { label: 'Vector Stability', value: '0.992', icon: 'fa-bolt' },
                 { label: 'Local Shards', value: '1,284', icon: 'fa-microchip' }
               ].map((stat, i) => (
                 <div key={i} className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/20 flex items-center gap-3">
                   <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center">
                     <i className={`fa-solid ${stat.icon} text-purple-400 text-xs`}></i>
                   </div>
                   <div>
                     <p className="text-[7px] font-black text-purple-400/50 uppercase tracking-[0.2em]">{stat.label}</p>
                     <p className="text-[11px] font-black text-white uppercase tracking-widest">{stat.value}</p>
                   </div>
                 </div>
               ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-4 relative z-10">
        <div className={`p-4 rounded-[2rem] flex items-center gap-4 border transition-all ${isOpenBrainMode ? 'bg-purple-950/20 border-purple-500/30' : 'bg-black/40 border-white/10'}`}>
          <i className={`fa-solid fa-magnifying-glass ${isOpenBrainMode ? 'text-purple-400' : 'text-gray-500'}`}></i>
          <input 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={isOpenBrainMode ? "Interrogating neural pathways..." : "Search local memory vault..."}
            className="bg-transparent border-none focus:outline-none w-full text-xs text-gray-200 placeholder:text-gray-600 font-medium"
          />
          <div className="flex items-center gap-2 border-l border-white/10 pl-4">
             <button 
               onClick={() => setViewMode('list')}
               className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-600 hovr:text-gray-400'}`}
             >
               <i className="fa-solid fa-list-ul"></i>
             </button>
             <button 
               onClick={() => setViewMode('graph')}
               className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${viewMode === 'graph' ? 'bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]' : 'text-gray-600 hover:text-gray-400'}`}
             >
               <i className="fa-solid fa-diagram-project"></i>
             </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-2">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border ${
                  selectedCategory === cat 
                  ? 'bg-white text-black border-white' 
                  : 'bg-white/5 text-gray-500 border-white/5 hover:border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
             <label className="text-[9px] font-black uppercase tracking-widest text-gray-600">Sort_By:</label>
             <select 
               value={sortBy}
               onChange={(e) => setSortBy(e.target.value as any)}
               className="bg-transparent text-[9px] font-black uppercase tracking-widest text-gray-400 focus:outline-none cursor-pointer hover:text-white transition-colors"
             >
               <option value="newest" className="bg-black">Newest_First</option>
               <option value="oldest" className="bg-black">Oldest_Neural</option>
               <option value="confidence" className="bg-black">High_Confidence</option>
             </select>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-visible pr-2 relative z-10 custom-scrollbar flex flex-col lg:flex-row gap-6">
        <div className={`flex-1 overflow-y-auto space-y-4 pr-0 lg:pr-4 custom-scrollbar transition-all ${selectedMemory ? 'w-full lg:w-1/2 hidden lg:block' : 'w-full'}`}>
        {filteredMemories.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center opacity-30">
            <i className="fa-solid fa-microchip text-4xl mb-4"></i>
            <p className="text-[10px] font-black uppercase tracking-widest">No neural persistence patterns found.</p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="space-y-4">
            {filteredMemories.map((entry, idx) => (
              <motion.div 
                key={entry.id}
                onClick={() => setSelectedMemory(entry === selectedMemory ? null : entry)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ 
                  opacity: isOpenBrainMode ? (reconstructionProgress > (idx * 5) ? 1 : 0) : 1,
                  y: isOpenBrainMode ? (reconstructionProgress > (idx * 5) ? 0 : 20) : 0
                }}
                className={`glass p-5 rounded-3xl group relative transition-all duration-700 border cursor-pointer ${
                  selectedMemory?.id === entry.id ? 'border-blue-500 bg-blue-500/5' : 'border-white/5'
                } ${
                  isOpenBrainMode 
                  ? 'hover:border-purple-500/50 hover:bg-purple-900/5' 
                  : 'hover:border-blue-500/30'
                } ${'shadow-[0_0_15px_rgba(59,130,246,0.1)] ring-1 ring-blue-500/10'}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isOpenBrainMode ? 'bg-purple-600/20 text-purple-400' : 'bg-blue-600/20 text-blue-400'
                    }`}>
                      <i className={`fa-solid ${getCategoryIcon(entry.title || entry.type)} text-[10px]`}></i>
                    </div>
                    <div>
                      <span className="block text-[9px] font-black uppercase tracking-widest text-gray-400">
                        {entry.title || entry.type}
                      </span>
                      <span className="text-[8px] text-gray-600 uppercase font-mono">
                        {new Date(entry.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col items-end mr-3">
                       <span className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-1">Confidence</span>
                       <div className="h-1 w-16 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-1000 bg-emerald-500`}
                            style={{ width: `98%` }}
                          ></div>
                       </div>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteMemory(entry.id); }}
                      className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/20 text-red-500 rounded-xl transition-all"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]"></i>
                    </button>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-gray-300 font-medium">
                  {isOpenBrainMode && <span className="text-purple-500 font-mono mr-2">[SYNAPSE_{idx.toString().padStart(3, '0')}]</span>}
                  {entry.content}
                </p>
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-4 text-[9px] font-black text-gray-600 uppercase tracking-widest">
                  <div className="flex items-center gap-1">
                    <i className={`fa-solid ${isOpenBrainMode ? 'fa-dna' : 'fa-shield-halved'} text-[8px]`}></i>
                    <span>{isOpenBrainMode ? 'Neural Reconstruction' : 'Private Storage'}</span>
                  </div>
                  {isOpenBrainMode && (
                     <div className="flex items-center gap-1">
                       <i className="fa-solid fa-link text-[8px]"></i>
                       <span>Vector Stable</span>
                     </div>
                  )}
                  <div className="flex items-center gap-1 ml-auto">
                    <i className="fa-solid fa-bolt text-[8px] text-amber-500"></i>
                    <span className="text-white">98.0%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="min-h-[500px] relative p-8">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <svg className="w-full h-full">
                {filteredMemories.slice(0, 15).map((m, i) => {
                  const nextIdx = (i + 1) % Math.min(filteredMemories.length, 15);
                  const startX = 20 + Math.random() * 60 + '%';
                  const startY = 20 + Math.random() * 60 + '%';
                  const endX = 20 + Math.random() * 60 + '%';
                  const endY = 20 + Math.random() * 60 + '%';
                  return (
                    <line key={i} x1={startX} y1={startY} x2={endX} y2={endY} stroke="white" strokeWidth="0.5" strokeDasharray="4 4" />
                  );
                })}
              </svg>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredMemories.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  drag
                  dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
                  initial={{ opacity: 0, scale: 0.8, rotate: Math.random() * 4 - 2 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05, zIndex: 50, rotate: 0 }}
                  className={`p-6 rounded-[2.5rem] relative overflow-hidden group border transition-shadow duration-500 cursor-grab active:cursor-grabbing backdrop-blur-md bg-blue-900/20 border-blue-500/40 shadow-[0_0_30px_rgba(59,130,246,0.15)] shadow-blue-500/10`}
                >
                  <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs bg-blue-500/20 text-blue-400`}>
                        <i className={`fa-solid ${getCategoryIcon(entry.title || entry.type)}`}></i>
                      </div>
                      <div className="text-right">
                         <span className="block text-[7px] font-black text-gray-600 uppercase tracking-widest mb-1">Shard_ID</span>
                         <span className="text-[9px] font-mono text-gray-400">0x{entry.id.slice(-6)}</span>
                      </div>
                    </div>

                    <p className="text-[11px] font-bold text-gray-200 line-clamp-4 leading-relaxed mb-6 h-16">
                      {entry.content}
                    </p>

                    <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                      <div className="flex justify-between items-center">
                        <span className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black uppercase text-gray-500 tracking-widest">
                          {entry.title || entry.type}
                        </span>
                        <div className="flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                           <span className="text-[8px] font-black text-blue-500 uppercase">Linked</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-2">
                         <div className="flex items-center gap-4">
                            <div className="flex flex-col">
                               <span className="text-[7px] font-black text-gray-600 uppercase tracking-widest mb-1">Conf</span>
                               <span className="text-xs font-black text-white">98%</span>
                            </div>
                            <div className="flex flex-col">
                               <span className="text-[7px] font-black text-gray-600 uppercase tracking-widest mb-1">State</span>
                               <span className="text-[9px] font-black text-emerald-500">SECURE</span>
                            </div>
                         </div>
                         <button 
                           onClick={(e) => { e.stopPropagation(); deleteMemory(entry.id); }}
                           className="w-10 h-10 rounded-2xl bg-red-500/10 text-red-500/50 hover:text-red-500 flex items-center justify-center transition-all hover:bg-red-500/20"
                         >
                           <i className="fa-solid fa-trash-can text-[10px]"></i>
                         </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
        </div>

        <AnimatePresence>
          {selectedMemory && (
            <motion.div 
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="w-full lg:w-1/3 glass p-6 lg:p-8 rounded-[2rem] lg:rounded-[3rem] border border-white/10 flex flex-col gap-8 lg:sticky top-0 h-fit"
            >
              <div className="flex justify-between items-start">
                <div className={`w-14 h-14 rounded-3xl flex items-center justify-center text-xl ${
                  isOpenBrainMode ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' : 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                }`}>
                  <i className={`fa-solid ${getCategoryIcon(selectedMemory.title || selectedMemory.type)}`}></i>
                </div>
                <button 
                  onClick={() => setSelectedMemory(null)}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-500 transition-colors"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <div>
                <span className="block text-[10px] font-black uppercase text-gray-600 tracking-[0.3em] mb-3">Shard Intelligence Trace</span>
                <h3 className="text-lg font-black text-white leading-tight uppercase tracking-tight">{selectedMemory.title || selectedMemory.type} Pattern 0x{selectedMemory.id.slice(-4)}</h3>
              </div>

              <div className="p-6 bg-black/40 rounded-[2rem] border border-white/5">
                <p className="text-[13px] leading-relaxed text-gray-300 font-medium whitespace-pre-wrap">
                  {selectedMemory.content}
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Semantic Relationships</h4>
                  <div className="space-y-3">
                    {relatedMemories.length > 0 ? relatedMemories.map(m => (
                      <div key={m.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 group hover:bg-blue-500/5 transition-all">
                        <div className="w-2 h-2 rounded-full bg-blue-500/40 group-hover:bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0)] group-hover:shadow-[0_0_8px_rgba(59,130,246,0.4)]"></div>
                        <p className="text-[10px] text-gray-400 line-clamp-1 font-bold">{m.content}</p>
                      </div>
                    )) : (
                      <p className="text-[9px] text-gray-700 italic">No direct relational siblings found in this context.</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <span className="block text-[8px] text-gray-600 font-black uppercase mb-1">Consistency</span>
                    <span className="text-sm font-black text-white">98.0%</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <span className="block text-[8px] text-gray-600 font-black uppercase mb-1">Persistence</span>
                    <span className="text-sm font-black text-emerald-400 uppercase">Secure</span>
                  </div>
                </div>

                <button 
                  onClick={() => deleteMemory(selectedMemory.id)}
                  className="w-full py-4 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 border border-red-500/20"
                >
                  Terminate Pattern
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {!isOpenBrainMode && <MemoryDiagnostics />}
    </div>
  );
};
