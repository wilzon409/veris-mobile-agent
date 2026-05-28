import React, { useEffect, useState } from 'react';
import { memoryService } from '../services/memory/VerisMemoryService';
import { MemoryStats } from '../services/memory/MemoryTypes';

export const MemoryDiagnostics: React.FC = () => {
    const [stats, setStats] = useState<MemoryStats | null>(null);

    const refreshStats = async () => {
        const s = await memoryService.getDiagnostics();
        setStats(s);
    };

    useEffect(() => {
        refreshStats();
        const interval = setInterval(refreshStats, 5000);
        return () => clearInterval(interval);
    }, []);

    if (!stats) return null;

    return (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mt-8">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Memory Architecture Diagnostics</h3>
                <button onClick={refreshStats} className="text-gray-400 hover:text-white transition-colors">
                    <i className="fa-solid fa-rotate-right text-xs"></i>
                </button>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-black/20 rounded-xl p-4">
                    <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Total Records</div>
                    <div className="text-xl font-mono text-cyan-400 font-bold">{stats.total}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-4">
                    <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Provider Events</div>
                    <div className="text-xl font-mono text-purple-400 font-bold">{stats.providerEvents}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-4">
                    <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Storage Size</div>
                    <div className="text-xl font-mono text-amber-400 font-bold">{stats.storageMb.toFixed(2)} MB</div>
                </div>
                <div className="bg-black/20 rounded-xl p-4">
                    <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Deduplications</div>
                    <div className="text-xl font-mono text-emerald-400 font-bold">{stats.duplicatePrevented}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                 <div className="flex flex-col gap-2 bg-black/20 rounded-xl p-4 text-xs font-mono">
                    <div className="flex justify-between">
                         <span className="text-gray-500">Vault Status:</span>
                         <span className={`font-bold uppercase ${stats.vaultStatus === 'unlocked' ? 'text-emerald-500' : stats.vaultStatus === 'locked' ? 'text-amber-500' : 'text-red-500'}`}>{stats.vaultStatus}</span>
                    </div>
                    <div className="flex justify-between">
                         <span className="text-gray-500">Encrypted Nodes:</span>
                         <span className="text-gray-300">{stats.encrypted}</span>
                    </div>
                 </div>

                 <div className="flex flex-col gap-2 bg-black/20 rounded-xl p-4 text-xs font-mono">
                    <div className="flex justify-between">
                         <span className="text-gray-500">Last Export:</span>
                         <span className="text-gray-300">{stats.lastExport ? new Date(stats.lastExport).toLocaleString() : 'NEVER'}</span>
                    </div>
                    <div className="flex justify-between">
                         <span className="text-gray-500">Last Import:</span>
                         <span className="text-gray-300">{stats.lastImport ? new Date(stats.lastImport).toLocaleString() : 'NEVER'}</span>
                    </div>
                 </div>
            </div>
        </div>
    );
};
