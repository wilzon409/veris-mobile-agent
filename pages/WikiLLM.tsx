import React from 'react';
import { motion } from 'motion/react';
import { VERIS_SKILLS, SkillCategory } from '../services/agentSkills';

export const WikiLLM: React.FC = () => {
  const categories = [
    { id: SkillCategory.HARDWARE, icon: 'fa-mobile-screen', color: 'text-emerald-400' },
    { id: SkillCategory.SECURITY, icon: 'fa-shield-halved', color: 'text-purple-400' },
    { id: SkillCategory.MEMORY, icon: 'fa-brain', color: 'text-orange-400' },
    { id: SkillCategory.MODEL, icon: 'fa-microchip', color: 'text-blue-400' },
  ];

  return (
    <div className="p-8 space-y-12 overflow-y-auto h-full custom-scrollbar pb-32">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-cyan-400/20 border border-cyan-400/30 rounded-2xl flex items-center justify-center">
             <i className="fa-solid fa-book-open-reader text-cyan-400 text-xl"></i>
           </div>
           <div>
              <h1 className="text-2xl font-black text-white uppercase tracking-widest">Wiki LLM <span className="text-gray-600">//</span> Agents</h1>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Foundational Knowledge & Tool Documentation</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          {categories.map((cat, i) => {
            const skillsInCat = VERIS_SKILLS.filter(s => s.category === cat.id);
            if (skillsInCat.length === 0) return null;
            
            return (
              <motion.div 
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass p-8 rounded-[2.5rem] border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent group hover:border-cyan-400/20 transition-all"
              >
                <i className={`fa-solid ${cat.icon} text-2xl ${cat.color} mb-6 group-hover:scale-110 transition-transform`}></i>
                <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4">{cat.id} Capabilities</h3>
                <div className="space-y-4">
                  {skillsInCat.map(skill => (
                    <div key={skill.id} className="border-l-2 border-white/5 pl-4 py-1">
                      <p className="text-[11px] font-black text-white uppercase tracking-wider">{skill.name}</p>
                      <p className="text-[9px] text-gray-500 leading-relaxed font-bold uppercase tracking-widest mt-1">{skill.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 glass p-10 rounded-[3rem] border border-white/10 bg-black/40 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-10">
              <i className="fa-solid fa-code text-9xl"></i>
           </div>
           <h2 className="text-lg font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3">
              <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
              Skill Verification Matrix v2.5
           </h2>
           <div className="grid grid-cols-1 gap-4 font-mono">
              {VERIS_SKILLS.map((skill, i) => (
                <div key={i} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white/[0.03] rounded-2xl border border-white/5 hover:bg-white/[0.06] transition-all">
                   <div className="space-y-1">
                      <span className="text-cyan-400 text-[10px] font-black uppercase tracking-widest">{skill.name}</span>
                      <p className="text-gray-500 text-[9px] uppercase font-bold">{skill.description}</p>
                   </div>
                   <div className="flex items-center gap-6">
                      <div className="text-right">
                         <span className="block text-[8px] text-gray-600 uppercase font-black">Expected Payload</span>
                         <span className="text-[9px] text-gray-400 font-bold">{skill.riskLevel}</span>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                         <i className="fa-solid fa-check text-emerald-400 text-xs text-[10px]"></i>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="p-10 bg-blue-500/10 border border-blue-500/20 rounded-[3rem] relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
           <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-4">Kernel Synchronization Manual</h3>
           <p className="text-[11px] text-gray-400 leading-relaxed font-black uppercase tracking-widest">
              The Veris Kernel operates on a <span className="text-blue-400">Layered Synchronous Bridge</span>. Each "Skill" is a shard of the Agent Core, explicitly provisioned for NPU execution. 
              If the <span className="text-white">PROVISION_STRICT</span> flag is set, any unmapped skill will result in a <span className="text-orange-400">HARDWARE_FAULT</span>.
           </p>
           <div className="flex gap-4 mt-8">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                 <span className="block text-[8px] text-gray-600 uppercase font-black mb-1">Architecture</span>
                 <span className="text-[10px] text-white font-bold">SYMMETRICAL_NPU</span>
              </div>
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                 <span className="block text-[8px] text-gray-600 uppercase font-black mb-1">Integrity</span>
                 <span className="text-[10px] text-white font-bold">TRUSTED_BOOT_ACTIVE</span>
              </div>
           </div>
        </div>

        <div className="p-10 bg-emerald-500/10 border border-emerald-500/20 rounded-[3rem] relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 shadow-[0_0_15px_rgba(52,211,153,0.5)]"></div>
           <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-4">Autonomous Web Ingestion Protocol</h3>
           <div className="space-y-4 text-[11px] text-gray-400 font-black uppercase tracking-widest leading-relaxed">
              <p>
                 To maintain <span className="text-emerald-400">absolute autonomy</span>, Veris employs a unidirectional data bridge. 
                 When external intelligence is required for grounding, the system follows these three immutable laws:
              </p>
              <div className="grid grid-cols-1 gap-4 mt-6">
                 <div className="p-6 bg-black/40 rounded-3xl border border-white/5">
                    <span className="text-emerald-400 text-xs font-black block mb-2">Law I: Neuro-Privacy Scrub</span>
                    <p className="text-[10px]">Every query is sharded and scrubbed of PII (Email, Phone, Loc) on-device before ever reaching the bridge. The web provider sees only generalized intent shards.</p>
                 </div>
                 <div className="p-6 bg-black/40 rounded-3xl border border-white/5">
                    <span className="text-emerald-400 text-xs font-black block mb-2">Law II: Inbound-Only Ingestion</span>
                    <p className="text-[10px]">Data flow is exclusively inbound. External results are pulled into the Local Vault (RAG) where they are processed by NPU-resident models. No internal context is ever leaked back to the provider.</p>
                 </div>
                 <div className="p-6 bg-black/40 rounded-3xl border border-white/5">
                    <span className="text-emerald-400 text-xs font-black block mb-2">Law III: Air-Gap Simulation</span>
                    <p className="text-[10px]">When 'ALLOW_NET' is OFF, the bridge is physically bypassed at the Kernel level. All reasoning reverts to the local Knowledge Vault, ensuring 100% offline autonomy.</p>
                 </div>
              </div>
           </div>
        </div>
        <div className="p-10 bg-purple-500/10 border border-purple-500/20 rounded-[3rem] relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]"></div>
           <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-4">Veris OS Evolution Roadmap</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: "Symmetrical P2P", status: "RESEARCHING", desc: "Air-gapped experience shard syncing between autonomous nodes." },
                { title: "Neuro-Visual Core", status: "PROTOTYPING", desc: "On-device optical grounding for real-world agent interactions." },
                { title: "Synaptic Pruning", status: "STAGING", desc: "Automated removal of low-entropy memory shards to maintain speed." }
              ].map((item, i) => (
                <div key={i} className="space-y-2">
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] text-white font-black uppercase">{item.title}</span>
                      <span className="text-[7px] text-purple-400 font-bold border border-purple-500/20 px-1 rounded">{item.status}</span>
                   </div>
                   <p className="text-[9px] text-gray-500 font-medium leading-relaxed">{item.desc}</p>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};
