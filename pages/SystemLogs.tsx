import React, { useEffect, useState, useRef } from 'react';
import { memoryService } from '../services/memory/VerisMemoryService';
import { MemoryRecord, MemoryType } from '../services/memory/MemoryTypes';

export const SystemLogs: React.FC = () => {
  const [logs, setLogs] = useState<MemoryRecord[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchLogs = async () => {
      let sysLogs = await memoryService.listMemories({ type: MemoryType.SYSTEM_EVENT });
      let privLogs = await memoryService.listMemories({ type: MemoryType.PRIVACY_EVENT });
      
      let allLogs = [...sysLogs, ...privLogs].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      
      if (allLogs.length === 0) {
        // Initialize with default logs
        const defaults = [
          "[BOOT] Veris_OS Secure Kernel Loaded",
          "[SYS_INIT] Native Library Extraction: arm64-v8a ... [SUCCESS]",
          "[SYS_INIT] AndroidManifest Parsed: tech.butterfly.app ... [OK]",
          "[INIT] NPU Cluster Sharding: 0xA19... [OK]",
          "[SWARM] Node Connection 1...8: [STABLE]",
          "[HARDWARE] Flashlight Bridge: [SYNCHRONIZED]",
          "[HARDWARE] WiFi Connectivity Overlay: [READY]",
          "[SEC] Neuro-Privacy Shield: [CALIBRATED]",
          "[KERN] Autonomous Web Bridge: [ISOLATED]"
        ];
        
        for (const log of defaults) {
          await memoryService.addMemory({
            id: crypto.randomUUID(),
            type: MemoryType.SYSTEM_EVENT,
            content: log,
            tags: ['KERNEL'],
            sensitivity: 'public',
            source: 'system'
          });
        }
        
        sysLogs = await memoryService.listMemories({ type: MemoryType.SYSTEM_EVENT });
        allLogs = sysLogs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      }
      
      setLogs(allLogs);
    };
    
    fetchLogs();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-end border-b border-white/5 pb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white uppercase mb-2">Kernel System Logs</h1>
          <p className="text-gray-500 text-xs font-black uppercase tracking-[0.3em]">Hardware & Neural Interaction Stacks</p>
        </div>
      </div>
      
      <div className="flex-1 glass rounded-[3rem] border border-white/5 overflow-hidden flex flex-col bg-black/60 font-mono">
        <div className="p-6 border-b border-white/5 flex gap-4 bg-white/[0.02]">
           <button className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/20 text-[10px] font-black text-cyan-400 uppercase tracking-widest">Master Log</button>
           <button className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-gray-500 uppercase tracking-widest hover:text-white transition-colors">NPU Kernel</button>
           <button className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-gray-500 uppercase tracking-widest hover:text-white transition-colors">Swarm Auth</button>
        </div>
        
        <div ref={scrollRef} className="flex-1 p-10 overflow-y-auto space-y-2 text-[11px] font-semibold text-cyan-400/70 custom-scrollbar">
           {logs.map((log) => (
             <p key={log.id}>
               <span className="text-gray-600">[{new Date(log.createdAt).toLocaleTimeString([], { hour12: false })}]</span> {log.content}
             </p>
           ))}
           <p className="animate-pulse">_</p>
        </div>
      </div>
    </div>
  );
};
