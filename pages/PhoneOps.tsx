import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// Mock types for IDE
declare global {
  interface Window {
    PhoneOpsBridge?: {
      setObserveOnly: (enabled: boolean) => void;
      isObserveOnlyEnabled: () => boolean;
      enableActionMode: () => void;
      disableActionMode: () => void;
      isActionModeActive: () => boolean;
      executeCommand: (type: string, target: string, payload: string) => boolean;
      getActionLogs: () => string;
      getRecentSummaries: () => string;
    };
  }
}

export default function PhoneOps() {
  const [observeEnabled, setObserveEnabled] = useState(false);
  const [actionEnabled, setActionEnabled] = useState(false);
  const [summaries, setSummaries] = useState<string[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    const bridge = window.PhoneOpsBridge;
    if (bridge) {
      setObserveEnabled(bridge.isObserveOnlyEnabled());
      setActionEnabled(bridge.isActionModeActive());
      
      const updateData = () => {
        try {
          setSummaries(JSON.parse(bridge.getRecentSummaries() || "[]"));
          setLogs(JSON.parse(bridge.getActionLogs() || "[]"));
          setActionEnabled(bridge.isActionModeActive());
        } catch(e) {}
      };
      
      updateData();
      const interval = setInterval(updateData, 2000);
      return () => clearInterval(interval);
    }
  }, []);

  useEffect(() => {
    if (actionEnabled) {
      setTimeLeft(300);
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    } else {
      setTimeLeft(300);
    }
  }, [actionEnabled]);

  const toggleObserve = () => {
    const newVal = !observeEnabled;
    window.PhoneOpsBridge?.setObserveOnly(newVal);
    setObserveEnabled(newVal);
    if (!newVal) {
      setActionEnabled(false);
    }
  };

  const enableAction = () => {
    if (!observeEnabled) return;
    window.PhoneOpsBridge?.enableActionMode();
    setActionEnabled(true);
  };

  const disableAction = () => {
    window.PhoneOpsBridge?.disableActionMode();
    setActionEnabled(false);
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-8 overflow-y-auto space-y-6">
      <div className="flex items-center gap-4 border-b border-white/10 pb-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex flex-shrink-0 items-center justify-center border border-emerald-500/30">
          <i className="fa-solid fa-mobile-screen text-emerald-400 text-xl" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Phone Operations</h1>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Local Accessibility Automator</p>
        </div>
      </div>

      {actionEnabled && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-orange-500/20 border border-orange-500/40 rounded-2xl flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <i className="fa-solid fa-triangle-exclamation text-orange-400 animate-pulse text-xl" />
            <div>
              <h3 className="text-orange-400 font-black uppercase text-sm">Action Mode Active</h3>
              <p className="text-[10px] text-orange-400/80 uppercase font-mono">Operations will expire in {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</p>
            </div>
          </div>
          <button onClick={disableAction} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-black uppercase text-[10px] rounded-xl transition-all shadow-lg active:scale-95">
            Emergency Stop
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 glass border-white/5 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-black uppercase text-sm">Observe Mode</h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Monitor Screen State</p>
            </div>
            <button 
              onClick={toggleObserve}
              className={`w-14 h-8 rounded-full transition-colors relative ${observeEnabled ? 'bg-emerald-500' : 'bg-gray-700'}`}
            >
              <motion.div 
                animate={{ x: observeEnabled ? 24 : 0 }}
                className="w-6 h-6 bg-white rounded-full absolute top-1 left-1" 
              />
            </button>
          </div>
        </div>

        <div className={`p-6 glass border-white/5 rounded-3xl space-y-4 ${!observeEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-black uppercase text-sm">Action Mode</h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Allow UI Interactions</p>
            </div>
            <button 
              onClick={actionEnabled ? disableAction : enableAction}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${actionEnabled ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300'}`}
            >
               {actionEnabled ? 'Disable' : 'Enable'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <h3 className="text-xs font-black text-gray-600 uppercase tracking-widest border-b border-white/5 pb-2">Recent Screen Summaries</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {summaries.length === 0 ? (
              <p className="text-[10px] text-gray-500 font-mono italic">No recent summaries.</p>
            ) : (
              summaries.reverse().map((s, i) => (
                <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 text-[10px] font-mono text-gray-400">
                  {s}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-black text-gray-600 uppercase tracking-widest border-b border-white/5 pb-2">Audit Log</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {logs.length === 0 ? (
              <p className="text-[10px] text-gray-500 font-mono italic">No actions executed recently.</p>
            ) : (
              logs.reverse().map((l, i) => (
                <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 text-[10px] font-mono text-blue-400 flex items-center gap-3">
                  <i className="fa-solid fa-bolt text-[8px]" />
                  {l}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Procedure Recorder (Mock for Phase 6A) */}
        <div className="p-6 bg-black/60 border border-white/5 rounded-3xl space-y-4 col-span-1">
          <div className="flex items-center gap-3 mb-2">
            <i className="fa-solid fa-record-vinyl text-red-500" />
            <h3 className="text-white font-black uppercase text-sm">Procedure Recorder</h3>
          </div>
          <p className="text-[10px] text-gray-500 font-mono italic">Record manual interactions to create automated tasks. (Phase 6F)</p>
          <button className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase text-gray-400 transition-colors border border-white/5">
            Start Recording Session
          </button>
        </div>

        {/* Sensitive App Blocklist (Mock for Phase 6A) */}
        <div className="p-6 bg-black/60 border border-white/5 rounded-3xl space-y-4 col-span-1">
          <div className="flex items-center gap-3 mb-2">
            <i className="fa-solid fa-shield-halved text-cyan-500" />
            <h3 className="text-white font-black uppercase text-sm">Target Blocklist</h3>
          </div>
          <div className="space-y-2 text-[10px] font-mono text-gray-400">
             <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                <span>com.android.settings.password</span>
                <span className="text-red-400 font-bold uppercase">Blocked</span>
             </div>
             <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                <span>com.chase.sig.android</span>
                <span className="text-red-400 font-bold uppercase">Blocked</span>
             </div>
             <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                <span>com.ofx.mobile</span>
                <span className="text-red-400 font-bold uppercase">Blocked</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
