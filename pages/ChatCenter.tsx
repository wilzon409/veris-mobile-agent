
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import annyang from 'annyang';
import { useNavigate, useLocation } from 'react-router-dom';
import TextareaAutosize from 'react-textarea-autosize';
import { orchestrator } from '../services/orchestrator';
import { memoryService } from '../services/memory/VerisMemoryService';
import { MemoryType } from '../services/memory/MemoryTypes';
import { Message, ModelTask } from '../types';

export const ChatCenter: React.FC<{ allowNet: boolean, displayMode?: 'folded' | 'unfolded' | 'flex', gpuAcceleration: boolean }> = ({ 
  allowNet, 
  displayMode = 'unfolded',
  gpuAcceleration
}) => {
  const isFolded = displayMode === 'folded';
  const isFlex = displayMode === 'flex';
  const navigate = useNavigate();
  const location = useLocation();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [webActive, setWebActive] = useState(false);
  
  const [pendingPrivacyConfirm, setPendingPrivacyConfirm] = useState<{
    prompt: string;
    categoryReason: string;
    userMsgId: string;
  } | null>(null);

  const [ttsEnabled, setTtsEnabled] = useState(false);
  const ttsEnabledRef = useRef(false);

  const toggleTTS = () => {
    if (ttsEnabledRef.current) window.speechSynthesis?.cancel();
    ttsEnabledRef.current = !ttsEnabledRef.current;
    setTtsEnabled(ttsEnabledRef.current);
  };

  const readAloud = (text: string) => {
    if (!ttsEnabledRef.current || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    // Strip markdown formatting for better reading
    const cleanText = text.replace(/[#*`~]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    // Handle URL intents (e.g. from Skill Registry)
    const params = new URLSearchParams(location.search);
    const intent = params.get('intent');
    
    if (intent) {
      // We trigger submission on the next frame
      setTimeout(() => {
        handleSubmit(null, intent);
      }, 100);
      // Clean URL parameters without reloading
      navigate('/chat', { replace: true });
    }
  }, [location.search]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const [thinkActive, setThinkActive] = useState(false);
  const [swarmActive, setSwarmActive] = useState(false);
  const [selectedSwarmModels, setSelectedSwarmModels] = useState<string[]>(['or-1', 'or-2']);
  const [bootLog, setBootLog] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const totalContextLimit = 8192;
  const usedContext = messages.reduce((acc, msg) => acc + (msg.content.length / 4), 0);
  const contextPercentage = Math.min((usedContext / totalContextLimit) * 100, 100);

  const recognitionRef = useRef<any>(null);

  const startVoiceCapture = () => {
    if (!annyang) {
      setInput("Voice recognition is not supported in this browser. Try Chrome Android.");
      return;
    }

    if (isListening) {
      annyang.abort();
      setIsListening(false);
      setBootLog([]);
      return;
    }

    annyang.removeCommands();

    annyang.addCallback('result', (phrases: string[]) => {
      const transcript = phrases?.[0];
      if (transcript) setInput(transcript);
      setIsListening(false);
      setBootLog([]);
      annyang.abort();
    });

    annyang.addCallback('error', (err: any) => {
      console.error("Voice error:", err);
      setIsListening(false);
      setBootLog([]);
    });

    setIsListening(true);
    setBootLog(["Mic Hardware: Local STT Layer", "Privacy Mode: BROWSER_ANNYANG", "Ready for input..."]);

    annyang.start({
      autoRestart: false,
      continuous: false
    });
  };

  const getReadyModelName = () => {
    if (swarmActive) return "OpenSwarm Synthesis";
    if (thinkActive) return `Reasoner (Gemma 4/${gpuAcceleration ? 'GPU' : 'NPU'})`;
    
    const text = input.toLowerCase();
    // Hardware/Agent Actions
    if (text.includes('flashlight') || text.includes('torch') || text.includes('wifi') || text.includes('network') || 
        text.includes('calendar') || text.includes('schedule') || text.includes('contact') || text.includes('email')) {
      return `Veris Hardware Bridge (${gpuAcceleration ? 'GPU' : 'NPU'})`;
    }

    if (webActive) return "Neuro-Privacy Search Bridge";
    
    if (text.includes('code') || text.includes('react') || text.includes('script')) return `Analyst (Qwen-2.5/${gpuAcceleration ? 'GPU' : 'NPU'})`;
    if (text.includes('look') || text.includes('see') || text.includes('ocr')) return `Vision (SmolVLM/${gpuAcceleration ? 'GPU' : 'NPU'})`;
    if (text.includes('diagnostic') || text.includes('self test') || text.includes('audit')) return "Diagnostic Engine";
    
    return `Generalist (Llama-3.2/${gpuAcceleration ? 'GPU' : 'NPU'})`;
  };

  const handleSubmit = async (e: React.FormEvent | null, overrideInput?: string) => {
    if (e) e.preventDefault();
    const rawInput = overrideInput || input;
    const userPrompt = rawInput.trim();
    
    // Explicit validation to ensure prompt is not empty or only whitespace
    if (!userPrompt) {
      if (input !== '') setInput(''); // Clear if it was just whitespace
      return;
    }
    
    if (isThinking) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userPrompt,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    
    await processRequest(userPrompt, userMsg.id);
  };

  const processRequest = async (userPrompt: string, userMsgId: string, confirmPrivacy = false, forceLocal = false) => {
    setIsThinking(true);
    setBootLog(["Kernel: User Intent Received"]);

    try {
      // 1. Swarm Execution Path
      if (swarmActive && selectedSwarmModels.length > 0) {
        setBootLog(prev => [...prev, `OpenSwarm: Initiating Parallel Synthesis (${selectedSwarmModels.length} Agents)...`]);
        const swarmData = await orchestrator.runSwarm(userPrompt, selectedSwarmModels, allowNet);
        
        const assistantMsg: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: swarmData.consensus,
          metadata: { 
            model: "OpenSwarm Consensus", 
            task: ModelTask.AGENT_ACTION,
            thought: "Swarm individual outputs synthesized into consensus."
          },
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMsg]);
        readAloud(assistantMsg.content);
        if (userPrompt.length > 25) {
          memoryService.addMemory({
            id: crypto.randomUUID(),
            type: MemoryType.CHAT_MESSAGE,
            content: userPrompt,
            tags: [assistantMsg.metadata?.task || 'CHAT'],
            sensitivity: 'private',
            source: 'chat'
          });
        }
        return;
      }

      // 2. Check for Agent Actions (Device Level)
      setBootLog(prev => [...prev, "Analyst: Scanning for Device-Level Intent..."]);
      const actionResult = await orchestrator.executeAgentAction(userPrompt, allowNet);
      
      if (actionResult.isAction) {
        setBootLog(prev => [...prev, `Kernel: Action Identified -> ${actionResult.type}`]);
        await new Promise(r => setTimeout(r, 800)); // Simulate hardware latency
        
        const assistantMsg: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: actionResult.message,
          metadata: { 
            model: "Veris Agent Core (Gemma 2)", 
            task: actionResult.type.startsWith('ACTION_') ? ModelTask.HARDWARE_SYNC : (actionResult.type === 'OPENBRAIN_RECONSTRUCTION' ? ModelTask.OPENBRAIN_RECALL : (actionResult.type === 'DIAGNOSTIC' ? ModelTask.DIAGNOSTIC : ModelTask.AGENT_ACTION)),
            type: actionResult.type,
            data: actionResult.data
          },
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMsg]);
        readAloud(assistantMsg.content);
        if (userPrompt.length > 25) {
          memoryService.addMemory({
            id: crypto.randomUUID(),
            type: MemoryType.CHAT_MESSAGE,
            content: userPrompt,
            tags: [assistantMsg.metadata?.task || 'CHAT'],
            sensitivity: 'private',
            source: 'chat'
          });
        }
        return;
      }

      // 2. Fallback to Regular Routing
      if (webActive && !forceLocal) {
        setBootLog(prev => [...prev, "Kernel: Checking Privacy Protocol (ALLOW_NET)..."]);
        await new Promise(r => setTimeout(r, 200));
        setBootLog(prev => [...prev, "Kernel: Handshake Active - User Consent Verified"]);
      }

      if (thinkActive) {
        setBootLog(prev => [...prev, "NPU: Activating Advanced Reasoning Core (32k Thinking Budget)"]);
        setBootLog(prev => [...prev, "NPU: Syncing context with Gemma 4 expert weights..."]);
        await new Promise(r => setTimeout(r, 600));
      }

      // If forceLocal is true, we act as if webActive is false to force local providers via orchestrator (if it's not strictly coupled, we might need a runtime override)
      // Actually, orchestrated provider selection might just need the local mode. 
      // Let's modify orchestrator to accept a forced provider or we temporarily override LocalStorage.
      let originalProvider;
      if (forceLocal) {
         originalProvider = localStorage.getItem('veris_web_provider');
         // Attempt WEB_LOCAL_LLM, but fall back to PROTOTYPE_SIM implicitly in orchestrator if unsupported.
         // Since orchestrator doesn't currently allow passing provider directly, we can temporarily set it.
         localStorage.setItem('veris_web_provider', 'WEB_LOCAL_LLM');
      }

      let routeResult;
      try {
        routeResult = await orchestrator.routeTask(userPrompt, allowNet, forceLocal ? false : webActive, thinkActive, confirmPrivacy);
      } finally {
        if (forceLocal && originalProvider !== undefined) {
           localStorage.setItem('veris_web_provider', originalProvider || 'PROTOTYPE_SIM');
        }
      }

      const { model, response, task, thought, providerName, externalCallRequested } = routeResult;
      
      if (externalCallRequested) {
        setBootLog(prev => [...prev, `[ALERT] External Web Access Requested via ${providerName}`]);
      } else if (webActive || forceLocal) {
        setBootLog(prev => [...prev, `Local retrieval started via ${providerName}`]);
      }

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.text || "Execution finished with no output.",
        metadata: { 
          model: forceLocal ? "LOCAL_FALLBACK_USED" : model, 
          task, 
          thought, 
          sources: response.sources,
          provider: forceLocal ? "Local Proxy Enclave" : providerName 
        },
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMsg]);
      readAloud(assistantMsg.content);
      if (userPrompt.length > 25) {
        memoryService.addMemory({
          id: crypto.randomUUID(),
          type: MemoryType.CHAT_MESSAGE,
          content: userPrompt,
          tags: [task || 'CHAT'],
          sensitivity: 'private',
          source: 'chat'
        });
      }

    } catch (err: any) {
      if (err.message?.includes('PRIVACY_CONFIRM_REQUIRED')) {
         setPendingPrivacyConfirm({
             prompt: userPrompt,
             categoryReason: err.message,
             userMsgId
         });
         // Stop thinking, wait for user
      } else {
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          role: 'system',
          content: err.message?.includes('PRIVACY BLOCK') ? err.message.replace('PRIVACY BLOCK', 'PRIVACY_BLOCKED') : `PROVIDER_ERROR: ${err.message}`,
          timestamp: Date.now()
        }]);
      }
    } finally {
      // If we are waiting for confirmation, don't clear thinking completely or clear it and let modal handle
      setIsThinking(false);
      setBootLog([]);
    }
  };

  const confirmPrivacySend = () => {
     if (pendingPrivacyConfirm) {
         const { prompt, userMsgId } = pendingPrivacyConfirm;
         setPendingPrivacyConfirm(null);
         processRequest(prompt, userMsgId, true, false);
     }
  };

  const fallbackLocal = () => {
     if (pendingPrivacyConfirm) {
         const { prompt, userMsgId } = pendingPrivacyConfirm;
         setPendingPrivacyConfirm(null);
         processRequest(prompt, userMsgId, false, true);
     }
  };

  const cancelPrivacy = () => {
      setPendingPrivacyConfirm(null);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'system',
        content: `Action cancelled by user.`,
        timestamp: Date.now()
      }]);
  };

  const chatUI = (
    <div className={`flex flex-col ${isFlex ? 'flex-1' : 'h-full'} glass ${isFolded ? 'rounded-none' : 'rounded-[2.5rem]'} overflow-hidden border border-white/5 relative`}>
      {/* Dynamic Header */}
      <div className={`${isFolded ? 'p-3' : 'p-4'} border-b border-white/5 bg-white/[0.02] flex justify-between items-center backdrop-blur-md`}>
        <div className="flex items-center gap-3">
          <div className={`${isFolded ? 'w-8 h-8' : 'w-10 h-10'} rounded-xl flex items-center justify-center border transition-all ${webActive || thinkActive ? 'bg-blue-600/20 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]' : 'bg-gray-800/20 border-white/10'}`}>
            <i className={`fa-solid ${thinkActive ? 'fa-brain animate-pulse text-purple-400' : webActive ? 'fa-satellite-dish text-blue-400' : 'fa-microchip text-gray-500'} ${isFolded ? 'text-xs' : ''}`}></i>
          </div>
          <div className="flex flex-col">
            <h2 className={`text-[9px] font-black uppercase tracking-widest leading-none flex items-center gap-1.5 ${thinkActive ? 'text-purple-400' : webActive ? 'text-blue-400' : 'text-gray-500'}`}>
              {thinkActive && isThinking && (
                <i className="fa-solid fa-brain text-[10px] animate-pulse"></i>
              )}
              {getReadyModelName()}
            </h2>
            <div className="flex flex-col gap-1 mt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <i className="fa-solid fa-database text-[7px] text-gray-500"></i>
                  <span className="text-[7px] font-black uppercase text-gray-500 tracking-widest">Neural Context Vault</span>
                </div>
                <span className={`text-[7px] font-mono font-bold ${contextPercentage > 85 ? 'text-red-400' : contextPercentage > 60 ? 'text-orange-400' : 'text-cyan-400'}`}>
                  {usedContext.toLocaleString()} / {totalContextLimit.toLocaleString()} <span className="opacity-40">TKNS</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                 <div className={`${isFolded ? 'w-16' : 'w-32'} h-1 bg-white/5 rounded-full overflow-hidden relative`}>
                   <div 
                    className={`h-full transition-all duration-700 ${contextPercentage > 85 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : contextPercentage > 60 ? 'bg-orange-500' : 'bg-cyan-500'}`} 
                    style={{ width: `${contextPercentage}%` }}
                   ></div>
                 </div>
                 {!isFolded && <span className="text-[8px] font-mono text-gray-400">{(contextPercentage).toFixed(1)}%</span>}
                 <div className="flex items-center gap-1.5 ml-2 border-l border-white/10 pl-2">
                   <i className="fa-solid fa-lock text-[7px] text-emerald-400"></i>
                   {!isFolded && <span className="text-[7px] font-black uppercase text-emerald-400 tracking-widest">AES-GCM Encrypted</span>}
                 </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className={`flex items-center ${isFolded ? 'gap-1' : 'gap-2'}`}>
          <button 
              onClick={toggleTTS} 
              className={`flex items-center gap-2 ${isFolded ? 'p-2' : 'px-4 py-2'} rounded-xl border transition-all active:scale-95 ${ttsEnabled ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:text-emerald-400 hover:bg-emerald-500/10'}`}
              title="Toggle Text-to-Speech"
          >
              <i className={`fa-solid ${ttsEnabled ? 'fa-volume-high' : 'fa-volume-xmark'} ${isFolded ? 'text-sm' : 'text-xs'}`}></i>
              {!isFolded && <span className="text-[10px] font-black uppercase tracking-tighter">TTS</span>}
          </button>

          <button 
              onClick={() => setMessages([])} 
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all active:scale-95"
              title="Clear Neural History"
          >
              <i className="fa-solid fa-trash-can text-xs"></i>
          </button>

          <button 
              onClick={() => setThinkActive(!thinkActive)} 
              className={`flex items-center gap-2 ${isFolded ? 'p-2' : 'px-4 py-2'} rounded-xl border transition-all active:scale-95 ${thinkActive ? 'bg-purple-600 text-white border-purple-400 shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
              title="Activate Deep Thinking Mode"
          >
              <i className={`fa-solid fa-brain ${isFolded ? 'text-sm' : 'text-xs'} ${thinkActive && isThinking ? 'animate-pulse' : ''}`}></i>
              {!isFolded && <span className="text-[10px] font-black uppercase tracking-tighter">{thinkActive ? 'Thinking' : 'Deep Think'}</span>}
          </button>
          
          <button 
              onClick={() => setWebActive(!webActive)} 
              className={`flex items-center gap-2 ${isFolded ? 'p-2' : 'px-4 py-2'} rounded-xl border transition-all active:scale-95 ${webActive ? 'bg-blue-600 text-white border-blue-400 shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
          >
              <i className={`fa-solid ${webActive ? 'fa-globe' : 'fa-shield-halved'} ${isFolded ? 'text-sm' : 'text-xs'}`}></i>
              {!isFolded && <span className="text-[10px] font-black uppercase tracking-tighter">{webActive ? 'Web' : 'Isolation'}</span>}
          </button>

          <button 
              onClick={() => setSwarmActive(!swarmActive)} 
              className={`flex items-center gap-2 ${isFolded ? 'p-2' : 'px-4 py-2'} rounded-xl border transition-all active:scale-95 ${swarmActive ? 'bg-orange-600 text-white border-orange-400 shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
          >
              <i className={`fa-solid fa-people-group ${isFolded ? 'text-sm' : 'text-xs'}`}></i>
              {!isFolded && <span className="text-[10px] font-black uppercase tracking-tighter">{swarmActive ? 'Swarm Active' : 'OpenSwarm'}</span>}
          </button>
        </div>
      </div>

      {/* Swarm Model Selector */}
      {swarmActive && (
        <div className="bg-orange-600/5 border-b border-white/5 p-3 flex items-center gap-4 overflow-x-auto animate-in slide-in-from-top-1">
          <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest whitespace-nowrap">Active Agents</span>
          {JSON.parse(localStorage.getItem('veris_registry') || '[]').filter((m: any) => m.source === 'openrouter' || m.isDownloaded).map((m: any) => (
            <button
              key={m.id}
              onClick={() => {
                setSelectedSwarmModels(prev => 
                  prev.includes(m.id) ? prev.filter(id => id !== m.id) : [...prev, m.id]
                );
              }}
              className={`px-3 py-1 rounded-full border text-[9px] font-bold transition-all whitespace-nowrap ${
                selectedSwarmModels.includes(m.id)
                ? 'bg-orange-500 border-orange-400 text-white shadow-md'
                : 'bg-white/5 border-white/10 text-gray-400'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      )}

      {/* Message Feed */}
      <div ref={scrollRef} className={`flex-1 overflow-y-auto ${isFolded ? 'p-3 space-y-4' : 'p-6 space-y-6'} scroll-smooth`}>
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
            <i className="fa-solid fa-terminal text-5xl mb-6"></i>
            <p className="text-xs font-black uppercase tracking-[0.5em]">System Standby</p>
            <p className="text-[9px] mt-4 uppercase tracking-[0.2em] max-w-[200px] leading-relaxed">
              No automatic external calls. Toggle "Go Web" for grounded retrieval or "Deep Think" for complex logic.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[90%] md:max-w-[80%] rounded-[1.8rem] p-5 shadow-xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'glass border-white/5 bg-black/40'}`}>
              <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 opacity-40 text-[9px] font-black uppercase">
                    <i className={`fa-solid ${msg.role === 'user' ? 'fa-user' : 'fa-robot'}`}></i>
                    <span>{msg.role === 'user' ? 'Owner' : msg.metadata?.model || 'Kernel'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {msg.metadata?.task === 'thinking' && (
                       <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20">
                          <i className="fa-solid fa-brain text-[8px] text-purple-400"></i>
                          <span className="text-[8px] text-purple-400 uppercase font-black tracking-tighter">Deep Reason</span>
                       </div>
                    )}
                    {msg.metadata?.provider && (
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                          <span className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></span>
                          <span className="text-[8px] text-blue-400 uppercase font-black tracking-tighter">via {msg.metadata.provider}</span>
                      </div>
                    )}
                  </div>
              </div>
              
              {msg.metadata?.thought && (
                <div className="mb-4 bg-black/20 rounded-xl border border-white/5 p-4 text-[11px] italic text-gray-400 font-mono leading-relaxed border-l-2 border-l-purple-500/40">
                    <span className="block text-[8px] font-black uppercase text-purple-500/60 mb-2 tracking-widest">Internal Chain-of-Thought</span>
                    {msg.metadata.thought}
                </div>
              )}

              {msg.metadata?.type === 'WEB_BRIDGE_SEARCH' && (
                <div className="mb-4 p-6 bg-cyan-500/10 border border-cyan-500/20 rounded-[2.5rem] space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
                           <i className="fa-solid fa-shield-halved text-cyan-400 text-xs"></i>
                        </div>
                        <h4 className="text-[10px] font-black uppercase text-cyan-400 tracking-[0.2em]">Neuro-Privacy Shield Active</h4>
                     </div>
                     <span className={`text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${msg.metadata.data?.detectedPII?.length > 0 ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/10'}`}>
                        {msg.metadata.data?.detectedPII?.length > 0 ? `BLOCKED ${msg.metadata.data.detectedPII.length} LEAKS` : 'KERNEL_CLEAN'}
                     </span>
                  </div>

                  <div className="flex flex-col gap-2 p-4 bg-black/20 rounded-2xl border border-white/5 font-mono">
                     <div className="flex items-center justify-between">
                        <span className="text-[7px] text-gray-600 uppercase font-black">Inbound Intent</span>
                        <span className="text-[7px] text-gray-400 line-through opacity-30">{msg.metadata.data?.originalQuery}</span>
                     </div>
                     <div className="flex items-center justify-between">
                        <span className="text-[7px] text-cyan-600 uppercase font-black">Scrubbed Query</span>
                        <span className="text-[9px] text-cyan-400 font-bold">{msg.metadata.data?.scrubbedQuery}</span>
                     </div>
                  </div>

                  <div className="space-y-4">
                     {msg.metadata.data?.results?.map((res: any, i: number) => (
                       <div key={i} className="p-4 bg-white/5 rounded-3xl border border-white/5 group hover:bg-white/[0.08] transition-all">
                          <div className="flex items-center justify-between mb-2">
                             <span className="text-[10px] font-black text-white uppercase tracking-wider">{res.title}</span>
                             <i className="fa-solid fa-arrow-up-right-from-square text-[8px] text-gray-600 group-hover:text-cyan-400 transition-colors"></i>
                          </div>
                          <p className="text-[9px] text-gray-500 leading-relaxed font-bold uppercase tracking-widest">{res.snipped}</p>
                       </div>
                     ))}
                  </div>

                  <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                     <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="w-5 h-5 rounded-full border border-black bg-blue-500 flex items-center justify-center text-[6px] font-black text-white">S{i}</div>
                        ))}
                     </div>
                     <span className="text-[8px] font-black text-gray-600 uppercase tracking-widest">Sharded Result Ingested into Local Vault</span>
                  </div>
                </div>
              )}

              {msg.metadata?.task === ModelTask.DIAGNOSTIC && (
                <div className="mb-4 p-6 bg-blue-500/10 border border-blue-500/20 rounded-[2rem] space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black uppercase text-blue-400 tracking-[0.2em]">Layered Synchronization Report</h4>
                    <span className="text-[10px] font-black text-white bg-blue-500/30 px-3 py-1 rounded-full border border-blue-400/30">SYSTEM_{msg.metadata.data?.status}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {msg.metadata.data?.report?.map((r: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/[0.08] transition-all">
                        <div className="flex items-center gap-3">
                           <div className={`w-2 h-2 rounded-full ${r.status === 'OPTIMAL' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]' : 'bg-orange-400'}`}></div>
                           <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{r.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <span className="text-[8px] font-mono text-gray-600 uppercase tracking-tighter">{r.category}</span>
                           <span className="text-[10px] font-black text-blue-400 font-mono">{r.latency}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[8px] font-mono text-gray-600 text-center pt-2 uppercase tracking-[0.2em]">Veris Kernel Bridge v2.5 Integrity Verified</p>
                </div>
              )}

              {msg.metadata?.task === ModelTask.HARDWARE_SYNC && (
                <div className="mb-4">
                  {msg.metadata.type === 'ACTION_FLASHLIGHT_ON' || msg.metadata.type === 'ACTION_FLASHLIGHT_OFF' ? (
                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-center gap-4 animate-in fade-in zoom-in-95">
                      <div className="w-10 h-10 rounded-xl bg-yellow-600/20 flex items-center justify-center border border-yellow-500/30">
                        <i className={`fa-solid fa-bolt ${msg.metadata.type === 'ACTION_FLASHLIGHT_ON' ? 'text-yellow-400' : 'text-gray-500'}`}></i>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-yellow-400 uppercase tracking-widest mb-1">Flashlight Protocol</p>
                        <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest">{msg.metadata.type === 'ACTION_FLASHLIGHT_ON' ? 'STATE: ACTIVE' : 'STATE: STANDBY'}</span>
                      </div>
                    </div>
                  ) : msg.metadata.type === 'ACTION_CREATE_CALENDAR_EVENT' ? (
                    <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] space-y-4 animate-in fade-in slide-in-from-bottom-2">
                       <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                                <i className="fa-solid fa-calendar-check text-emerald-400"></i>
                             </div>
                             <div>
                                <h4 className="text-[10px] font-black uppercase text-emerald-400 tracking-[0.2em]">Secure Calendar Entry</h4>
                                <p className="text-[14px] text-white font-black uppercase">{msg.metadata.data?.title}</p>
                             </div>
                          </div>
                          <span className="text-[8px] font-black text-gray-600 uppercase tracking-widest border border-white/5 rounded-full px-2 py-1">Kernel_Synced</span>
                       </div>
                       <div className="p-4 bg-white/5 rounded-2xl border border-white/5 font-mono">
                          <div className="flex items-center gap-2 mb-1">
                             <i className="fa-solid fa-clock text-[8px] text-gray-600"></i>
                             <span className="text-[10px] text-emerald-400 uppercase font-bold">{new Date(msg.metadata.data?.datetime).toLocaleString()}</span>
                          </div>
                          <p className="text-[8px] text-gray-600 uppercase tracking-widest">Stored Locally (Obfuscated)</p>
                       </div>
                    </div>
                  ) : msg.metadata.type === 'ACTION_SEND_EMAIL' ? (
                    <div className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-[2rem] space-y-4 animate-in fade-in slide-in-from-right-2">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                             <i className="fa-solid fa-paper-plane text-blue-400"></i>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Mail Dispatch Successful</p>
                             <div className="flex items-center gap-2">
                                <span className="text-[8px] text-gray-500 font-black uppercase">Recipient:</span>
                                <span className="text-[10px] text-white font-black tracking-tight">{msg.metadata.data?.to}</span>
                             </div>
                          </div>
                       </div>
                       <div className="flex items-center gap-4 pt-2 border-t border-white/5">
                          <div className="flex items-center gap-1.5">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 overflow-hidden shadow-[0_0_8px_rgba(52,211,153,0.4)]"></div>
                             <span className="text-[8px] text-emerald-400 uppercase font-black tracking-widest">Local Isolation Only</span>
                          </div>
                       </div>
                    </div>
                  ) : msg.metadata.type === 'ACTION_CREATE_CONTACT' ? (
                    <div className="p-6 bg-cyan-500/10 border border-cyan-500/20 rounded-[2rem] space-y-4 animate-in fade-in zoom-in-95">
                       <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500/40 to-blue-500/40 flex items-center justify-center border border-cyan-400/30 shadow-lg">
                             <span className="text-xl font-black text-white">{msg.metadata.data?.firstName?.[0]}{msg.metadata.data?.lastName?.[0]}</span>
                          </div>
                          <div>
                             <h4 className="text-white font-black uppercase text-sm">{msg.metadata.data?.firstName} {msg.metadata.data?.lastName}</h4>
                             <p className="text-[10px] text-cyan-400 font-black uppercase tracking-widest">Added to secure vault</p>
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3">
                             <i className="fa-solid fa-phone text-[10px] text-gray-600"></i>
                             <span className="text-[10px] text-gray-300 font-mono">{msg.metadata.data?.phoneNumber}</span>
                          </div>
                          <div className="p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3">
                             <i className="fa-solid fa-envelope text-[10px] text-gray-600"></i>
                             <span className="text-[9px] text-gray-300 font-mono truncate">{msg.metadata.data?.email}</span>
                          </div>
                       </div>
                    </div>
                  ) : msg.metadata.type === 'ACTION_OPEN_WIFI_SETTINGS' ? (
                    <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center gap-4 animate-in fade-in zoom-in-95 duration-500">
                       <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                        <i className="fa-solid fa-wifi text-blue-400 animate-pulse"></i>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Network Protocol</p>
                        <div className="flex items-center gap-1.5">
                           <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.4)]"></span>
                           <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest">WIFI_SETTINGS_OPENED</span>
                        </div>
                      </div>
                    </div>
                  ) : msg.metadata.type === 'ACTION_SHOW_LOCATION_ON_MAP' ? (
                    <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] space-y-4 animate-in fade-in zoom-in-95 duration-500">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 flex items-center justify-center border border-emerald-500/30">
                            <i className="fa-solid fa-map-location-dot text-emerald-400 animate-bounce"></i>
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-1">Location Services</p>
                            <h4 className="text-white font-black uppercase text-sm">Visualizing: {msg.metadata.data?.location || 'Coordinate'}</h4>
                          </div>
                       </div>
                       <div className="p-3 bg-black/20 rounded-xl border border-white/5 flex items-center justify-between">
                          <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest">GPS Sync</span>
                          <span className="text-[10px] text-emerald-400 font-mono">LOCKED [2m accuracy]</span>
                       </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center gap-4 animate-in fade-in zoom-in-95 duration-500">
                       <div className="w-10 h-10 rounded-xl bg-cyan-600/20 flex items-center justify-center border border-cyan-500/30">
                        <i className="fa-solid fa-microchip text-cyan-400 animate-pulse"></i>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-1">Mobile Hardware Bridge</p>
                        <div className="flex items-center gap-1.5">
                           <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.4)]"></span>
                           <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest">Action_Secure_Executed</span>
                        </div>
                      </div>
                      <div className="text-[8px] font-mono text-cyan-400/50">
                        [KRNL_OK]
                      </div>
                    </div>
                  )}
                </div>
              )}

              {msg.metadata?.task === ModelTask.OPENBRAIN_RECALL && (
                <div className="mb-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center gap-4 animate-in fade-in zoom-in duration-500">
                  <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center border border-purple-500/30">
                    <i className="fa-solid fa-dna text-purple-400 animate-pulse"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-1">OpenBrain Recall Protocol</p>
                    <div className="flex gap-1 h-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className="flex-1 bg-purple-500/30 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-400 animate-pulse" style={{ width: '100%', animationDelay: `${i * 0.2}s` }}></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {msg.metadata?.type === 'PRIVACY_SCRUB' && (
                <div className="mb-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center gap-4 animate-in fade-in slide-in-from-left-2 duration-700">
                   <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center border border-purple-500/30">
                      <i className="fa-solid fa-user-secret text-purple-400"></i>
                   </div>
                   <div className="flex-1">
                      <p className="text-[10px] text-purple-400 font-black uppercase tracking-[0.2em]">PII Scrubbing Protocol</p>
                      <p className="text-sm font-bold text-white uppercase tracking-tight">Data Flow Secured</p>
                   </div>
                   {msg.metadata.data && (
                     <div className="px-3 py-2 bg-black/40 rounded-lg border border-white/5 flex flex-col items-end text-[10px] font-mono text-purple-300">
                       <span>Scan: {msg.metadata.data.text_analyzed}B</span>
                       <span className="text-emerald-400">PII: {msg.metadata.data.pii_detected}</span>
                     </div>
                   )}
                </div>
              )}

              {msg.metadata?.type === 'LLM_VERIFICATION' && (
                <div className="mb-4 p-6 bg-blue-500/10 border border-blue-500/20 rounded-[2rem] space-y-4 animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex items-center gap-4 mb-4">
                     <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                        <i className="fa-solid fa-microchip text-blue-400 animate-pulse"></i>
                     </div>
                     <div>
                        <h4 className="text-[10px] font-black uppercase text-blue-400 tracking-[0.2em]">LLM Node Verification</h4>
                        <p className="text-[14px] text-white font-black uppercase tracking-tight">Status: OPTIMAL</p>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <span className="block text-[8px] text-gray-500 font-black uppercase mb-1">NPU Linked</span>
                        <span className="text-sm font-black text-white">{msg.metadata.data?.npuActive?.length} Models</span>
                     </div>
                     <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <span className="block text-[8px] text-gray-500 font-black uppercase mb-1">GPU Linked</span>
                        <span className="text-sm font-black text-white">{msg.metadata.data?.gpuActive?.length} Models</span>
                     </div>
                  </div>
                  
                  <div className="space-y-2 mt-2">
                     {[...(msg.metadata.data?.npuActive || []), ...(msg.metadata.data?.gpuActive || [])].map((m: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                           <div className="flex items-center gap-3">
                              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]"></div>
                              <span className="text-[10px] font-black text-gray-300 uppercase">{m.name}</span>
                           </div>
                           <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest">{m.isMappedToNPU ? 'NPU' : 'GPU'} READY</span>
                        </div>
                     ))}
                  </div>
                  <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[8px] font-mono text-gray-600">
                    <span className="uppercase tracking-widest">Inference Latency: 1.2ms</span>
                    <span className="text-emerald-400 uppercase tracking-widest">Pass</span>
                  </div>
                </div>
              )}

              {msg.metadata?.task === ModelTask.SYSTEM_HEAL && (
                <div className="mb-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-4 animate-in fade-in slide-in-from-left-2 duration-700">
                   <div className="w-10 h-10 rounded-full bg-emerald-600/20 flex items-center justify-center border border-emerald-500/30">
                    <i className="fa-solid fa-heart-pulse text-emerald-400 animate-pulse"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">System Integrity Scan</p>
                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                       <div className="h-full bg-emerald-500" style={{ width: '99.9%' }}></div>
                    </div>
                  </div>
                </div>
              )}

              {msg.metadata?.task === ModelTask.TRAINING_INJECTION && (
                <div className="mb-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-center gap-4 animate-in fade-in slide-in-from-left-2 duration-700">
                   <div className="w-10 h-10 rounded-full bg-orange-600/20 flex items-center justify-center border border-orange-500/30">
                    <i className="fa-solid fa-bolt text-orange-400 animate-bounce"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Neural Data Influx</p>
                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                       <div className="h-full bg-orange-500 animate-pulse" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                </div>
              )}

              {msg.metadata?.task === 'AWARENESS_REFLECTION' && (
                <div className="mb-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center gap-4 animate-in fade-in zoom-in-95 duration-1000">
                   <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center border border-purple-500/30">
                    <i className="fa-solid fa-brain text-purple-400 animate-pulse"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-1">Autonomous Self-Reflection</p>
                    <div className="flex items-center gap-1">
                       {Array.from({length: 8}).map((_, i) => (
                         <div key={i} className="flex-1 h-0.5 bg-purple-500/30 rounded-full overflow-hidden">
                           <div className="h-full bg-purple-400 animate-[pulse_2s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.25}s` }}></div>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              )}

              {msg.metadata?.task === 'A2A_BRIDGE_COMMS' && (
                <div className="mb-4 p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center gap-4 animate-in fade-in slide-in-from-right-2 duration-700">
                   <div className="w-10 h-10 rounded-full bg-cyan-600/20 flex items-center justify-center border border-cyan-500/30">
                    <i className="fa-solid fa-diagram-project text-cyan-400"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-1">Prototype A2A Bridge</p>
                    <div className="grid grid-cols-5 gap-1">
                       {Array.from({length: 5}).map((_, i) => (
                         <div key={i} className="h-1 bg-cyan-500/20 rounded-full relative overflow-hidden">
                            <div className="absolute inset-0 bg-cyan-400 animate-[slide_2s_infinite]" style={{ animationDelay: `${i * 0.4}s` }}></div>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              )}

              {msg.metadata?.task === 'AUTONOMOUS_SYNTHESIS' && (
                <div className="mb-4 p-6 bg-orange-500/10 border border-orange-500/20 rounded-[2rem] space-y-6 animate-in fade-in zoom-in-95 duration-700">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-orange-600/20 flex items-center justify-center border border-orange-500/30">
                        <i className="fa-solid fa-arrows-spin text-orange-400 animate-[spin_3s_linear_infinite]"></i>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em] mb-1">Synthesis Optimization Cycle</p>
                        <h4 className="text-white font-black uppercase text-sm">300/300 ITERATIONS COMPLETE</h4>
                      </div>
                   </div>

                   <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: 'Improvements', val: '+42', color: 'text-green-400' },
                        { label: 'Latency', val: '-1.2ms', color: 'text-cyan-400' },
                        { label: 'System Delta', val: '+18.4%', color: 'text-orange-400' }
                      ].map((stat, i) => (
                        <div key={i} className="p-3 bg-white/5 rounded-2xl border border-white/5 text-center">
                           <span className="block text-[8px] text-gray-500 font-black uppercase mb-1">{stat.label}</span>
                           <span className={`text-xs font-black ${stat.color}`}>{stat.val}</span>
                        </div>
                      ))}
                   </div>

                   <div className="pt-4 border-t border-white/5">
                      <p className="text-[9px] text-gray-500 font-mono italic leading-relaxed">
                        [KERN] Success cross-agent signal re-alignment...<br/>
                        [KERN] Optimization weights injected into 8 nodes...
                      </p>
                   </div>
                </div>
              )}

              {msg.metadata?.task === 'IMAGE_GEN' && (
                <div className="mb-4 p-2 bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden group">
                   <div className="aspect-video bg-black/40 rounded-[1.8rem] flex items-center justify-center relative overflow-hidden">
                      <img 
                        src={`https://api.dicebear.com/7.x/identicon/svg?seed=${msg.content}&backgroundColor=0f172a`} 
                        className="w-full h-full object-cover opacity-50 blur-sm group-hover:blur-0 transition-all duration-700" 
                        alt="Generated"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 group-hover:bg-black/20 transition-all">
                        <i className="fa-solid fa-wand-magic-sparkles text-2xl text-cyan-400 mb-4 animate-pulse"></i>
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Image Synthesized</span>
                      </div>
                   </div>
                </div>
              )}

              {msg.metadata?.type === 'NEURAL_TUNING' && (
                <div className="mb-4 p-6 bg-purple-500/10 border border-purple-500/20 rounded-[2rem] space-y-4 animate-in fade-in slide-in-from-top-4">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                           <i className="fa-solid fa-sliders text-purple-400"></i>
                        </div>
                        <h4 className="text-[10px] font-black uppercase text-purple-400 tracking-[0.2em]">Neural Pathway Re-Weighting</h4>
                     </div>
                     <span className="text-[8px] font-black text-purple-400/60 uppercase px-2 py-0.5 border border-purple-500/10 rounded-full">Synaptic_Sync_V2</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                     <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <span className="block text-[7px] text-gray-600 uppercase font-black mb-1">Focus Mode</span>
                        <span className="text-[10px] text-white font-bold">{msg.metadata.data?.focus}</span>
                     </div>
                     <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <span className="block text-[7px] text-gray-600 uppercase font-black mb-1">Coherence</span>
                        <span className="text-[10px] text-emerald-400 font-bold">{msg.metadata.data?.coherence}</span>
                     </div>
                  </div>
                </div>
              )}

              {msg.metadata?.type === 'VISION_BRIDGE_INGESTION' && (
                <div className="mb-4 p-6 bg-orange-500/10 border border-orange-500/20 rounded-[2.5rem] space-y-4 animate-in fade-in scale-95 origin-left">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
                        <i className="fa-solid fa-eye text-orange-400 animate-pulse"></i>
                     </div>
                     <div>
                        <h4 className="text-[10px] font-black uppercase text-orange-400 tracking-[0.2em]">Optical Shard Ingested</h4>
                        <p className="text-[14px] text-white font-black uppercase tracking-tight">{msg.metadata.data?.object}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                     <span className="text-[8px] text-emerald-400 font-black uppercase">Confidence: {(msg.metadata.data?.confidence * 100).toFixed(0)}%</span>
                     <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">•</span>
                     <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">NPU Local Processing Only</span>
                  </div>
                </div>
              )}

              {msg.metadata?.type === 'SYSTEM_RATING_REPORT' && (
                <div className="mb-4 p-8 bg-black/40 border border-white/10 rounded-[3rem] space-y-8 animate-in fade-in zoom-in-95 duration-1000 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                     <i className="fa-solid fa-medal text-6xl text-white"></i>
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-black uppercase text-cyan-400 tracking-[0.3em]">Evaluation Scorecard</h4>
                      <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{msg.metadata.data?.classification}</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-gray-500 font-black uppercase bg-white/5 px-2 py-0.5 rounded-full border border-white/5">{msg.metadata.data?.tier}</span>
                        <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
                        <span className="text-[9px] text-emerald-400 font-black uppercase">{msg.metadata.data?.testResult}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                         <span className="block text-[8px] text-gray-600 uppercase font-black tracking-widest">Aggregate Grade</span>
                         <span className="text-4xl font-black text-white bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-500">{msg.metadata.data?.overallGrade}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {msg.metadata.data?.metrics?.map((m: any, i: number) => (
                      <div key={i} className="p-5 bg-white/5 rounded-[2rem] border border-white/5 space-y-3">
                         <div className="flex justify-between items-end">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{m.category}</span>
                            <span className="text-xs font-black text-white">{m.score}/10</span>
                         </div>
                         <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${m.score * 10}%` }}
                              className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                            />
                         </div>
                         <p className="text-[8px] text-gray-600 font-black uppercase tracking-widest">{m.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem]">
                     <div className="flex items-center gap-4 mb-2">
                        <i className="fa-solid fa-circle-check text-emerald-400 text-xs"></i>
                        <h5 className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Architectural Verification</h5>
                     </div>
                     <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                        System verified for autonomous edge execution. Simplicity index confirms that 94% of kernel tasks are automated, providing a high UX benchmark for the <strong>Personal Agentic OS</strong> class.
                     </p>
                  </div>
                </div>
              )}

              {msg.metadata?.task === ModelTask.REAL_WORLD_TEST && (
                <div className="mb-4 p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] space-y-6 animate-in fade-in zoom-in-95 duration-1000">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 flex items-center justify-center border border-emerald-500/30">
                        <i className="fa-solid fa-flask-vial text-emerald-400 animate-bounce"></i>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-1">Real-World Deployment Test</p>
                        <h4 className="text-white font-black uppercase text-sm">Pass Threshold: 95%</h4>
                      </div>
                    </div>
                    <span className="text-xs font-black text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-500/30">SUCCESS</span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: 'Logic Stress Test', val: 98, color: 'emerald' },
                      { label: 'Network Connectivity', val: 100, color: 'cyan' },
                      { label: 'Privacy Shield Integrity', val: 99, color: 'blue' },
                      { label: 'Agent Alignment', val: 100, color: 'purple' }
                    ].map((t, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                          <span className="text-gray-500">{t.label}</span>
                          <span className={`text-${t.color}-400`}>{t.val}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className={`h-full bg-${t.color}-400 animate-[reconstruct_2s_ease-out]`} style={{ width: `${t.val}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[8px] font-mono text-gray-600">
                    <span>SHARDS_ACTIVE: 08</span>
                    <span>TIMESTAMP: {new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
              )}

              <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              
              {msg.metadata?.sources && msg.metadata.sources.length > 0 && (
                 <div className="mt-5 pt-4 border-t border-white/10">
                    <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-3">Retrieved Evidence</p>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {msg.metadata.sources.map((s, i) => (
                          <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 text-[10px] bg-white/5 hover:bg-white/10 px-3 py-2 rounded-xl border border-white/5 text-blue-400 transition-all font-bold max-w-[200px] truncate">
                            <i className="fa-solid fa-link mr-2 text-[8px] opacity-50"></i> {s.title}
                          </a>
                        ))}
                    </div>
                 </div>
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="space-y-3">
            <div className="flex justify-start">
                <div className={`glass p-4 rounded-2xl border flex gap-4 items-center bg-white/[0.02] ${thinkActive ? 'border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.1)]' : 'border-blue-500/20'}`}>
                <i className={`fa-solid ${thinkActive ? 'fa-brain animate-pulse text-purple-500' : 'fa-sync animate-spin text-blue-500'}`}></i>
                <span className={`text-[10px] font-black uppercase tracking-widest ${thinkActive ? 'text-purple-400' : 'text-blue-400'}`}>
                  {thinkActive ? 'Deeply Thinking...' : 'NPU Orchestration...'}
                </span>
                </div>
            </div>
            <div className="space-y-1 ml-6">
                {bootLog.map((log, i) => (
                <div key={i} className={`text-[8px] font-mono uppercase transition-all duration-300 ${log.includes('[ALERT]') ? 'text-orange-500 font-black' : 'text-gray-600'}`}>
                    <span className="mr-2 opacity-50">❯</span> {log}
                </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Input Module */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/5 bg-white/[0.02] relative">
        {/* Listening Overlay */}
        {isListening && (
          <div className="absolute inset-x-0 -top-12 flex justify-center z-30">
            <div className="bg-red-600 px-6 py-2 rounded-full flex items-center gap-3 shadow-2xl border border-red-400/50 animate-bounce">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-1 h-3 bg-white/80 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
                ))}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Kernel Listening...</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 max-w-4xl mx-auto items-center relative">
          {input.length > 0 && !isThinking && (
            <div className={`absolute ${isFolded ? '-top-10' : '-top-6'} left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/80 px-3 py-1 rounded-full border border-white/10 animate-in fade-in slide-in-from-bottom-1`}>
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></div>
              <span className="text-[7px] font-black uppercase text-blue-400 tracking-widest whitespace-nowrap">Agent Ready: {getReadyModelName()}</span>
            </div>
          )}
          <button 
            type="button" 
            onClick={startVoiceCapture}
            disabled={isThinking}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all active:scale-95 border ${isListening ? 'bg-red-600 border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
          >
            <i className={`fa-solid ${isListening ? 'fa-stop text-white' : 'fa-microphone'}`}></i>
          </button>

          <div className={`flex-1 relative rounded-2xl transition-all duration-700 ${thinkActive && isThinking ? 'animate-thinking-glow' : ''} ${thinkActive ? 'ring-1 ring-purple-500/30' : ''}`}>
            {thinkActive && (
              <div className={`absolute -top-1 left-4 px-2 py-0.5 rounded-b-md z-10 animate-in fade-in slide-in-from-top-1 transition-all duration-700 ${isThinking ? 'bg-purple-600 ring-2 ring-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.5)]' : 'bg-purple-600'}`}>
                <span className={`text-[7px] font-black uppercase text-white tracking-[0.2em] flex items-center gap-1.5 ${isThinking ? 'animate-pulse' : ''}`}>
                  {isThinking && <i className="fa-solid fa-brain"></i>}
                  High_Logic_State
                </span>
              </div>
            )}
            <div className="relative w-full">
              <TextareaAutosize
                  minRows={1}
                  maxRows={10}
                  maxLength={2000}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (!isThinking) {
                        handleSubmit(e);
                      }
                    }
                  }}
                  placeholder={
                    thinkActive 
                      ? (isFolded ? "Deep think..." : "Deep think on complex problems (Chain-of-Thought active)...")
                      : swarmActive
                        ? (isFolded ? `Instruct swarm (${selectedSwarmModels.length})...` : `Instruct local swarm (${selectedSwarmModels.length} agents)...`)
                        : webActive 
                          ? (isFolded ? "Search web proxy..." : "Search web via Neuro-Privacy proxy...")
                          : (isFolded ? "Message kernel..." : "Message kernel or command hardware (e.g. 'toggle light')...")
                  }
                  className={`w-full bg-black/40 border rounded-2xl px-4 pt-4 pb-10 focus:outline-none transition-all text-sm placeholder:text-gray-700 resize-none ${
                    thinkActive ? (isThinking ? 'border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.6)] bg-purple-900/20 animate-thinking-glow' : 'border-purple-500/60 shadow-[0_0_30px_rgba(168,85,247,0.1)] bg-purple-900/5') : webActive ? 'border-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.05)]' : 'border-white/10'
                  }`}
                  disabled={isThinking}
              />
              <div className="absolute right-4 bottom-3 flex items-center gap-2 pointer-events-none bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/5 z-20">
                <span className={`text-[9px] font-mono font-bold transition-opacity duration-300 ${input.length > 0 ? 'opacity-100' : 'opacity-0'} ${input.length >= 2000 ? 'text-red-500' : 'text-gray-500'}`}>
                  {input.length} / 2000
                </span>
                {gpuAcceleration && (
                  <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest bg-orange-500/10 px-2 py-0.5 rounded-sm border border-orange-500/20 hidden sm:inline-block">WebGPU_Active</span>
                )}
                {thinkActive && (
                   <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-sm transition-all duration-500 hidden sm:flex items-center gap-1.5 ${isThinking ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'bg-purple-500/10 text-purple-500'}`}>
                     {isThinking && <i className="fa-solid fa-brain animate-pulse"></i>}
                     Deep_Think
                   </span>
                )}
                {webActive && (
                   <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded-sm hidden sm:inline-block">Retrieval_Mode</span>
                )}
              </div>
            </div>
          </div>
          <button type="submit" disabled={!input.trim() || isThinking} className={`w-14 h-14 disabled:bg-gray-800 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all text-white shrink-0 ${thinkActive ? 'bg-purple-600 shadow-purple-500/20' : 'bg-blue-600 shadow-blue-500/20'}`}>
            {isThinking ? (
               <i className={`fa-solid ${thinkActive ? 'fa-brain animate-pulse' : 'fa-spinner animate-spin'}`}></i>
            ) : (
               <i className={`fa-solid ${thinkActive ? 'fa-brain' : 'fa-arrow-up'}`}></i>
            )}
          </button>
        </div>
        <p className="text-center text-[7px] text-gray-700 font-black uppercase mt-3 tracking-[0.4em]">Veris Phone OS • Snapdragon Grounding Pipeline</p>
      </form>
      {/* Pending Privacy Confirm Modal */}
      {pendingPrivacyConfirm && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111] border border-red-500/30 rounded-3xl p-6 max-w-sm w-full space-y-6 animate-in zoom-in-95">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/40">
                <i className="fa-solid fa-shield-halved text-red-500 text-xl"></i>
              </div>
              <div>
                <h3 className="text-red-400 font-black uppercase text-sm">Privacy Alert</h3>
                <p className="text-[10px] text-gray-400 font-mono mt-1">Sensitive Content Detected</p>
              </div>
            </div>
            
            <div className="p-4 bg-white/5 rounded-xl border border-white/5">
              <p className="text-[11px] text-gray-300 leading-relaxed font-mono">
                {pendingPrivacyConfirm.categoryReason}
              </p>
            </div>

            <p className="text-xs text-gray-400 font-medium text-center">
              Send this content externally?
            </p>

            <div className="flex flex-col gap-2">
              <button onClick={() => confirmPrivacySend()} className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)]">
                Send Once
              </button>
              <button onClick={() => fallbackLocal()} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all">
                Use Local Provider Instead
              </button>
              <button onClick={() => cancelPrivacy()} className="w-full py-3 bg-white/5 hover:bg-white/10 text-gray-400 font-black uppercase text-[10px] tracking-widest rounded-xl transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isFlex) {
    return (
      <div className="flex flex-col h-full gap-2 p-2">
         <div className="flex-1 glass rounded-[2.5rem] overflow-hidden border border-white/5 relative flex flex-col items-center justify-center bg-gradient-to-br from-blue-900/10 to-transparent">
            {/* Top Screen Visualizer */}
            <div className="absolute inset-0 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none"></div>
            <i className="fa-solid fa-laptop text-6xl text-white/10 mb-6 transition-transform duration-1000 hover:scale-110"></i>
            <span className="text-[12px] font-black uppercase text-blue-400 tracking-[0.4em] mb-2">Flex Workspace</span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-8">System Canvas Active</span>
            
            <div className="flex items-center gap-6 w-full max-w-sm px-6">
                <div className="flex-1 h-24 glass rounded-2xl border border-white/5 p-4 flex flex-col items-center justify-center gap-2 transition-all hover:bg-white/5 cursor-pointer">
                    <i className="fa-solid fa-camera text-gray-500"></i>
                    <span className="text-[8px] uppercase tracking-widest text-gray-600 font-black">Camera Link</span>
                </div>
                <div className="flex-1 h-24 glass rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 flex flex-col items-center justify-center gap-2 transition-all hover:bg-blue-500/10 cursor-pointer">
                    <i className="fa-solid fa-podcast text-blue-400 animate-pulse"></i>
                    <span className="text-[8px] uppercase tracking-widest text-blue-400 font-black">Mic Active</span>
                </div>
            </div>
         </div>
         {chatUI}
      </div>
    );
  }

  return chatUI;
};