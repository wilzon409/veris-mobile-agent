
import React from 'react';
import { VERIS_SKILLS, SkillCategory } from '../services/agentSkills';
import { useNavigate } from 'react-router-dom';

export const SkillRegistry: React.FC = () => {
  const navigate = useNavigate();

  const invokeSkill = (intent?: string) => {
    if (!intent) return;
    navigate(`/chat?intent=${encodeURIComponent(intent)}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-2 h-8 bg-cyan-500 shadow-[0_0_15px_rgba(34,211,238,0.5)]"></div>
             <h1 className="text-4xl font-black text-white tracking-widest uppercase">Agent Skills</h1>
          </div>
          <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-[10px]">Neural Interface & Hardware Bridge Registry</p>
        </div>
        <div className="flex gap-4 p-4 glass rounded-3xl border border-white/5">
           <div className="flex flex-col">
              <span className="text-[8px] text-gray-600 font-black uppercase mb-1">Active Bridges</span>
              <span className="text-xl font-black text-white">08/08</span>
           </div>
           <div className="w-px bg-white/5 mx-2"></div>
           <div className="flex flex-col">
              <span className="text-[8px] text-gray-600 font-black uppercase mb-1">Response Avg</span>
              <span className="text-xl font-black text-emerald-400">12ms</span>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {VERIS_SKILLS.map((skill) => (
          <div key={skill.id} className="group relative overflow-hidden glass rounded-[2.5rem] border border-white/5 p-8 hover:bg-white/[0.03] transition-all duration-500">
             <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
                <i className={`fa-solid ${
                  skill.category === SkillCategory.HARDWARE ? 'fa-microchip' : 
                  skill.category === SkillCategory.SECURITY ? 'fa-shield-halved' : 
                  skill.category === SkillCategory.MEMORY ? 'fa-brain' : 'fa-gear'
                } text-6xl text-white`}></i>
             </div>

             <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${
                  skill.category === SkillCategory.HARDWARE ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 
                  skill.category === SkillCategory.SECURITY ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 
                  skill.category === SkillCategory.MEMORY ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'bg-gray-500/10 border-white/10 text-gray-400'
                }`}>
                   <i className={`fa-solid ${
                     skill.category === SkillCategory.HARDWARE ? 'fa-bolt' : 
                     skill.category === SkillCategory.SECURITY ? 'fa-shield' : 
                     skill.category === SkillCategory.MEMORY ? 'fa-dna' : 'fa-gear'
                   } text-sm`}></i>
                </div>
                <div>
                   <h3 className="text-white font-black uppercase text-sm tracking-widest">{skill.name}</h3>
                   <span className="text-[9px] text-gray-600 font-black uppercase tracking-widest">{skill.category} / {skill.localOnly ? 'LOCAL_ONLY' : 'BRIDGE_ENABLED'}</span>
                </div>
             </div>

             <p className="text-xs text-gray-400 leading-relaxed font-medium mb-8">
                {skill.description}
             </p>

             <div className="space-y-4">
                <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-gray-600">
                   <span>Kernel Execution Path</span>
                   <span className="text-emerald-400">Risk: {skill.riskLevel}</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 animate-[reconstruct_3s_infinite]" style={{ width: '100%' }}></div>
                </div>
             </div>

             <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                   {Object.keys(skill.parameters).map(p => (
                     <div key={p} className="px-3 py-1 bg-black/40 rounded-full border border-white/5 flex items-center gap-2">
                        <span className="text-[8px] text-gray-600 font-black uppercase">Param</span>
                        <span className="text-[9px] text-white font-mono font-bold tracking-tight">{p}: {skill.parameters[p]}</span>
                     </div>
                   ))}
                </div>
                <button 
                  onClick={() => invokeSkill(skill.id)}
                  className="px-6 py-2 bg-white/5 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-widest text-gray-400 hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/40 transition-all active:scale-95 whitespace-nowrap"
                >
                  Invoke Bridge
                </button>
             </div>
          </div>
        ))}

        {/* Action Integration Card */}
        <div className="md:col-span-2 glass rounded-[2.5rem] border border-blue-500/20 bg-blue-500/5 p-10 flex flex-col md:flex-row items-center gap-10">
           <div className="w-32 h-32 rounded-[30%] bg-blue-600/20 flex items-center justify-center border border-blue-500/40 relative">
              <i className="fa-solid fa-mobile-screen-button text-4xl text-blue-400 animate-pulse"></i>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-xs text-black font-black">
                 <i className="fa-solid fa-check"></i>
              </div>
           </div>
           <div className="flex-1 space-y-4">
              <h2 className="text-2xl font-black text-white uppercase tracking-widest">Mobile Action Integration</h2>
              <p className="text-sm text-gray-400 font-medium leading-relaxed">
                 All Veris Expert Agents are natively integrated with the Android System Framework. Natural language intents are parsed by the NPU and routed directly to hardware-level APIs.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                 {[
                   { icon: 'fa-flashlight', label: 'Flashlight' },
                   { icon: 'fa-calendar', label: 'Calendar' },
                   { icon: 'fa-address-book', label: 'Contacts' },
                   { icon: 'fa-envelope', label: 'Email' },
                   { icon: 'fa-wifi', label: 'WiFi Control' }
                 ].map(i => (
                   <div key={i.label} className="flex items-center gap-2 px-4 py-2 bg-black/40 rounded-2xl border border-white/5">
                      <i className={`fa-solid ${i.icon} text-[10px] text-blue-400`}></i>
                      <span className="text-[9px] text-white font-black uppercase tracking-widest">{i.label}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
