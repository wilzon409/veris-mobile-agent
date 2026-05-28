
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HFModel } from '../types';

interface TaskLog {
  id: string;
  timestamp: number;
  status: 'success' | 'failure';
  message: string;
  duration: number;
}

interface ScheduledTask {
  id: string;
  name: string;
  description: string;
  cron: string;
  model: string;
  status: 'active' | 'paused' | 'running';
  lastRun?: number;
  nextRun: number;
  dependencyId?: string;
  logs?: TaskLog[];
}

export const Scheduler: React.FC = () => {
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [viewHistoryTaskId, setViewHistoryTaskId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<ScheduledTask | null>(null);
  const [models, setModels] = useState<HFModel[]>([]);
  const [searchModel, setSearchModel] = useState('');
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  // Form State
  const [form, setForm] = useState({
    name: '',
    description: '',
    cron: '',
    model: '',
    dependencyId: ''
  });

  useEffect(() => {
    const savedTasks = localStorage.getItem('veris_scheduled_tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      const initial: ScheduledTask[] = [
        {
          id: '1',
          name: 'Memory Vault Sharding',
          description: 'Compresses and indexes semantic triples from the last 24h into the global graph.',
          cron: '0 0 * * *',
          model: 'Qwen 2.5 7B Instruct',
          status: 'active',
          lastRun: Date.now() - 3600000 * 4,
          nextRun: Date.now() + 3600000 * 20
        },
        {
          id: '2',
          name: 'Neural Hygiene Audit',
          description: 'Prunes low-confidence synaptic paths to maintain sharding velocity.',
          cron: '*/30 * * * *',
          model: 'Diagnostic Engine',
          status: 'running',
          lastRun: Date.now() - 1500000,
          nextRun: Date.now() + 300000
        }
      ];
      setTasks(initial);
      localStorage.setItem('veris_scheduled_tasks', JSON.stringify(initial));
    }

    const savedModels = localStorage.getItem('veris_registry');
    if (savedModels) {
      setModels(JSON.parse(savedModels));
    }
  }, []);

  const saveTasks = (newTasks: ScheduledTask[]) => {
    setTasks(newTasks);
    localStorage.setItem('veris_scheduled_tasks', JSON.stringify(newTasks));
  };

  const isDependencyMet = (task: ScheduledTask) => {
    if (!task.dependencyId) return true;
    const dep = tasks.find(t => t.id === task.dependencyId);
    if (!dep) return true;
    // For simulation, we assume dependency is met if it has a lastRun and is not currently failing (status is not paused)
    return dep.status !== 'paused' && (dep.lastRun || 0) > 0;
  };

  const toggleStatus = (id: string) => {
    saveTasks(tasks.map(t => {
      if (t.id === id) {
        if (t.status === 'paused' && !isDependencyMet(t)) {
          // Visual feedback if dependency not met
          console.warn("Dependency not met for task", t.name);
        }
        return { ...t, status: t.status === 'active' || t.status === 'running' ? 'paused' : 'active' };
      }
      return t;
    }));
  };

  const forceRun = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (!isDependencyMet(task)) {
      alert(`Dependency Failure: Task "${task.name}" requires "${tasks.find(t => t.id === task.dependencyId)?.name}" to complete first.`);
      return;
    }

    const startTime = Date.now();
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'running' } : t));
    
    setTimeout(() => {
      const completionTime = Date.now();
      const duration = completionTime - startTime;
      const isSuccess = Math.random() > 0.1; // 90% success rate simulation

      const newLog: TaskLog = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: completionTime,
        status: isSuccess ? 'success' : 'failure',
        message: isSuccess 
          ? `Neural sharding complete. Processed 1.2M triples across ${task.model}. Cache synchronized.`
          : `Sharding collision detected in block 0x${Math.floor(Math.random() * 1000).toString(16)}. Kernel rollback initiated.`,
        duration
      };

      setTasks(prev => {
        const next = prev.map(t => {
          if (t.id === id) {
            const currentLogs = t.logs || [];
            return { 
              ...t, 
              status: isSuccess ? 'active' as const : 'paused' as const, 
              lastRun: completionTime, 
              nextRun: completionTime + 3600000,
              logs: [newLog, ...currentLogs].slice(0, 50) // Keep last 50 logs
            };
          }
          return t;
        });
        localStorage.setItem('veris_scheduled_tasks', JSON.stringify(next));
        return next;
      });
    }, 3000);
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const handleDefine = () => {
    setForm({ name: '', description: '', cron: '0 * * * *', model: '', dependencyId: '' });
    setEditingTask(null);
    setIsAdding(true);
  };

  const handleEdit = (task: ScheduledTask) => {
    setForm({
      name: task.name,
      description: task.description,
      cron: task.cron,
      model: task.model,
      dependencyId: task.dependencyId || ''
    });
    setEditingTask(task);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      saveTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...form } : t));
    } else {
      const newTask: ScheduledTask = {
        id: crypto.randomUUID(),
        ...form,
        status: 'active',
        nextRun: Date.now() + 3600000
      };
      saveTasks([...tasks, newTask]);
    }
    setIsAdding(false);
  };

  const filteredModels = models.filter(m => 
    m.isDownloaded && (
      m.name.toLowerCase().includes(searchModel.toLowerCase()) ||
      m.repo.toLowerCase().includes(searchModel.toLowerCase())
    )
  );

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      <header className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase">Neural Scheduler</h1>
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-[0.3em] mt-1">Autonomous Background Orchestration</p>
        </div>
        <button 
          onClick={handleDefine}
          className="px-6 py-2 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:bg-emerald-400 transition-colors"
        >
          Define New Task
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-auto pr-2 custom-scrollbar pb-10">
        <AnimatePresence>
          {tasks.map(task => (
            <motion.div 
              key={task.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-6 rounded-[2.5rem] border transition-all group ${
                task.status === 'running' 
                ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.1)]' 
                : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                     task.status === 'running' ? 'bg-emerald-500/20 border-emerald-500/30 animate-pulse' : 'bg-white/5 border-white/10'
                   }`}>
                      <i className={`fa-solid ${task.status === 'running' ? 'fa-microchip text-emerald-400' : 'fa-clock text-gray-500'}`}></i>
                   </div>
                   <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-tight">{task.name}</h3>
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">{task.cron}</p>
                   </div>
                </div>
                <div className="flex gap-2">
                   <button 
                     onClick={() => setViewHistoryTaskId(task.id)}
                     className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-600 hover:text-cyan-400 transition-colors"
                     title="View History"
                   >
                      <i className="fa-solid fa-list-check text-[10px]"></i>
                   </button>
                   <button 
                     onClick={() => handleEdit(task)}
                     className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-600 hover:text-white transition-colors"
                   >
                      <i className="fa-solid fa-pen text-[10px]"></i>
                   </button>
                   <button 
                     onClick={() => toggleStatus(task.id)}
                     className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                       task.status === 'active' || task.status === 'running' 
                       ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                       : 'bg-white/5 border-white/10 text-gray-600'
                     }`}
                   >
                      <i className={`fa-solid ${task.status === 'running' || task.status === 'active' ? 'fa-pause' : 'fa-play'}`}></i>
                   </button>
                   <button 
                     onClick={() => deleteTask(task.id)}
                     className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-600 hover:text-red-500 transition-colors"
                   >
                      <i className="fa-solid fa-trash-can"></i>
                   </button>
                </div>
              </div>

              <p className="text-[11px] text-gray-400 font-medium leading-relaxed mb-6 h-12 overflow-hidden">
                {task.description}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                 <div className="p-3 bg-black/20 rounded-2xl border border-white/5">
                    <span className="block text-[7px] text-gray-600 font-black uppercase mb-1">Expert Hub</span>
                    <span className="text-[9px] text-white font-bold">{task.model}</span>
                 </div>
                 <div className="p-3 bg-black/20 rounded-2xl border border-white/5">
                    <span className="block text-[7px] text-gray-600 font-black uppercase mb-1">Status</span>
                    <span className={`text-[9px] font-black uppercase ${
                      task.status === 'running' ? 'text-emerald-400' : task.status === 'active' ? 'text-cyan-400' : 'text-gray-600'
                    }`}>{task.status}</span>
                 </div>
              </div>

              {task.dependencyId && (
                <div className={`mb-6 p-4 rounded-3xl border flex items-center gap-4 transition-all ${
                  isDependencyMet(task) 
                  ? 'bg-emerald-500/5 border-emerald-500/20' 
                  : 'bg-red-500/5 border-red-500/20'
                }`}>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    isDependencyMet(task) ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400 animate-pulse'
                  }`}>
                    <i className={`fa-solid ${isDependencyMet(task) ? 'fa-link' : 'fa-link-slash'} text-xs`}></i>
                  </div>
                  <div className="flex-1">
                    <span className={`block text-[7px] font-black uppercase tracking-widest ${isDependencyMet(task) ? 'text-emerald-500/60' : 'text-red-500/60'}`}>
                      {isDependencyMet(task) ? 'Prerequisite_Synchronized' : 'Dependency_Lock_Active'}
                    </span>
                    <span className="text-[10px] text-white font-bold">
                      {tasks.find(t => t.id === task.dependencyId)?.name || 'Unknown Synapse'}
                    </span>
                  </div>
                  {!isDependencyMet(task) && (
                    <div className="text-[7px] font-black py-1 px-2 bg-red-500/20 text-red-500 rounded-lg uppercase tracking-widest">Locked</div>
                  )}
                </div>
              )}

              <div className="flex gap-2 mb-6">
                 <button 
                   onClick={() => forceRun(task.id)}
                   disabled={task.status === 'running' || (!isDependencyMet(task))}
                   className={`flex-1 py-3 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all border ${
                     task.status === 'running'
                     ? 'bg-emerald-500 text-black border-emerald-400'
                     : !isDependencyMet(task)
                       ? 'bg-white/5 border-white/10 text-gray-600 grayscale cursor-not-allowed'
                       : 'bg-white/5 hover:bg-emerald-400 hover:text-black border-white/10 hover:border-emerald-400'
                   }`}
                 >
                   {task.status === 'running' ? 'Executing_Logic...' : 'Force_Sharding_Run'}
                 </button>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-gray-500">
                 <span>Last: {task.lastRun ? new Date(task.lastRun).toLocaleTimeString() : 'NEVER'}</span>
                 <span className="text-cyan-500">Next: {new Date(task.nextRun).toLocaleTimeString()}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {viewHistoryTaskId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-end bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="w-full max-w-md h-full bg-black/90 border-l border-white/10 rounded-l-[3rem] p-8 flex flex-col shadow-2xl relative"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                   <h2 className="text-lg font-black text-white uppercase tracking-widest leading-tight">
                     Execution Log
                   </h2>
                   <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mt-1">
                     {tasks.find(t => t.id === viewHistoryTaskId)?.name}
                   </p>
                </div>
                 <button 
                   onClick={() => setViewHistoryTaskId(null)} 
                   className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
                 >
                   <i className="fa-solid fa-xmark"></i>
                 </button>
              </div>

              <div className="flex-1 overflow-auto pr-2 custom-scrollbar space-y-4">
                {tasks.find(t => t.id === viewHistoryTaskId)?.logs?.length ? (
                  tasks.find(t => t.id === viewHistoryTaskId)?.logs?.map(log => (
                    <div key={log.id} className="p-4 rounded-3xl bg-white/5 border border-white/5 space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`}></div>
                          <span className={`text-[10px] font-black uppercase ${log.status === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {log.status}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-gray-600">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                        {log.message}
                      </p>
                      <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[8px] font-mono text-gray-600 uppercase tracking-widest">
                        <span>Latency: {log.duration}ms</span>
                        <span>Shard: 0x{log.id.slice(0, 4)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-40 flex flex-col items-center justify-center text-center p-8 bg-white/5 border border-dashed border-white/10 rounded-[2rem]">
                    <i className="fa-solid fa-database text-gray-800 text-3xl mb-4"></i>
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">No Log Entries Found</p>
                    <p className="text-[8px] text-gray-700 font-bold uppercase tracking-widest mt-2">Awaiting Local Execution Cycle</p>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-white/5">
                <button 
                  onClick={() => forceRun(viewHistoryTaskId)}
                  className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-black font-black uppercase tracking-[0.2em] rounded-2xl transition-all active:scale-95"
                >
                  <i className="fa-solid fa-bolt mr-2"></i> Trigger Signal
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg glass-dark border border-white/10 rounded-[3rem] p-8 space-y-6 overflow-hidden relative"
            >
              <div className="flex justify-between items-center">
                 <h2 className="text-lg font-black text-white uppercase tracking-widest">
                   {editingTask ? 'Edit Sharding Task' : 'Define Neural Task'}
                 </h2>
                 <button onClick={() => setIsAdding(false)} className="text-gray-500 hover:text-white">
                   <i className="fa-solid fa-xmark"></i>
                 </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Task Alpha_Name</label>
                  <input 
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="e.g. Memory_Index_Sync"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Heuristic Description</label>
                  <textarea 
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    placeholder="Describe the neural goals..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white h-20 resize-none focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Neural Prerequisite (Optional)</label>
                  <select 
                    value={form.dependencyId}
                    onChange={e => setForm({...form, dependencyId: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-500/50 appearance-none"
                  >
                    <option value="" className="bg-black text-gray-500">None (Independent Execution)</option>
                    {tasks.filter(t => !editingTask || t.id !== editingTask.id).map(t => (
                      <option key={t.id} value={t.id} className="bg-black text-white">
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Cron Intensity</label>
                    <input 
                      required
                      value={form.cron}
                      onChange={e => setForm({...form, cron: e.target.value})}
                      placeholder="0 0 * * *"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div className="space-y-1 relative">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Expert Agent</label>
                    <div 
                      onClick={() => setShowModelDropdown(!showModelDropdown)}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white flex justify-between items-center cursor-pointer hover:border-white/20 transition-colors"
                    >
                      <span className={form.model ? 'text-white' : 'text-gray-500'}>
                        {form.model || 'Select Model...'}
                      </span>
                      <i className={`fa-solid fa-chevron-down text-[8px] transition-transform ${showModelDropdown ? 'rotate-180' : ''}`}></i>
                    </div>

                    {showModelDropdown && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-full left-0 right-0 mb-2 bg-black/90 border border-white/10 rounded-2xl p-2 z-[110] shadow-2xl backdrop-blur-xl"
                      >
                        <div className="p-2 border-b border-white/5 mb-2">
                           <input 
                             autoFocus
                             placeholder="Search Shards..."
                             className="w-full bg-white/5 border border-white/5 rounded-lg px-3 py-1.5 text-[10px] text-white focus:outline-none"
                             value={searchModel}
                             onChange={e => setSearchModel(e.target.value)}
                           />
                        </div>
                        <div className="max-h-40 overflow-y-auto no-scrollbar space-y-1">
                          {filteredModels.map(m => (
                            <button 
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setForm({...form, model: m.name});
                                setShowModelDropdown(false);
                                setSearchModel('');
                              }}
                              className={`w-full px-3 py-2 text-left rounded-lg transition-colors group flex items-start gap-2 ${form.model === m.name ? 'bg-emerald-500/10 border border-emerald-500/20' : 'hover:bg-white/5 border border-transparent'}`}
                            >
                              <i className={`fa-solid fa-cube text-[10px] mt-0.5 ${form.model === m.name ? 'text-emerald-400' : 'text-gray-500 group-hover:text-cyan-400'}`}></i>
                              <div className="flex-1">
                                <p className={`text-[10px] font-black ${form.model === m.name ? 'text-emerald-400' : 'text-gray-300 group-hover:text-cyan-400'}`}>{m.name}</p>
                                <p className="text-[8px] text-gray-600 font-mono mt-0.5">{m.repo}</p>
                              </div>
                              {(m.isMappedToNPU || m.isMappedToGPU) && (
                                <span className={`text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${form.model === m.name ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                                  {m.isMappedToGPU ? 'GPU_READY' : 'NPU_READY'}
                                </span>
                              )}
                            </button>
                          ))}
                          {filteredModels.length === 0 && (
                            <p className="text-center py-4 text-[8px] text-gray-600 uppercase font-black tracking-widest">No Active Weights Found</p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={!form.name || !form.cron || !form.model}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-800 disabled:text-gray-600 text-black font-black uppercase tracking-[0.3em] rounded-2xl shadow-xl transition-all"
                >
                  {editingTask ? 'Apply Matrix Updates' : 'Commit to Kernel'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="mt-auto p-8 glass rounded-[3rem] border border-white/5 bg-emerald-500/5">
         <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
               <i className="fa-solid fa-bolt-lightning text-2xl text-emerald-400"></i>
            </div>
            <div>
               <h4 className="text-sm font-black text-white uppercase tracking-widest mb-1">Kernel Automation Bridge</h4>
               <p className="text-[10px] text-gray-400 font-medium leading-relaxed max-w-xl">
                 Background tasks are executed within the **Veris Enclave**. Using local NPU sharding, these tasks run without waking the high-power CPU cores, ensuring 100% privacy and maximum battery efficiency.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

