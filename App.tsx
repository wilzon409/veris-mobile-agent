
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Dashboard } from './pages/Dashboard';
import { ChatCenter } from './pages/ChatCenter';
import { Settings } from './pages/Settings';
import { MemoryVault } from './pages/MemoryVault';
import { ModelRegistry } from './pages/ModelRegistry';
import { TrainingCore } from './pages/TrainingCore';
import { KnowledgeGraph } from './pages/KnowledgeGraph';
import { SystemLogs } from './pages/SystemLogs';
import { WikiLLM } from './pages/WikiLLM';
import { PromptLab } from './pages/PromptLab';
import { Scheduler } from './pages/Scheduler';
import { ArchiveVault } from './pages/ArchiveVault';
import { SkillRegistry } from './pages/SkillRegistry';
import PhoneOps from './pages/PhoneOps';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { PrivacyShield } from './components/PrivacyShield';
import { memoryService } from './services/memory/VerisMemoryService';

const AppContent: React.FC = () => {
  const [allowNet, setAllowNet] = useState<boolean>(false);
  const [gpuAcceleration, setGpuAcceleration] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [displayMode, setDisplayMode] = useState<'folded' | 'unfolded' | 'flex'>('unfolded');
  const [isSplitView, setIsSplitView] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [booted, setBooted] = useState(false);
  const location = useLocation();

  useEffect(() => {
    memoryService.runMigrationIfNecessary().then(() => {
      setBooted(true);
    });
  }, []);

  useEffect(() => {
    // Auto-detect based on window width for real responsiveness
    const handleResize = () => {
      // Z Fold front screen is very narrow, inner screen is wider.
      if (window.innerWidth <= 680 && displayMode !== 'folded') {
        setDisplayMode('folded');
      } else if (window.innerWidth > 680 && displayMode === 'folded') {
        setDisplayMode('unfolded');
      }
    };
    
    // Initial check
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [displayMode]);

  const handleDisplayToggle = (mode: 'folded' | 'unfolded' | 'flex') => {
    setIsTransitioning(true);
    setTimeout(() => {
      setDisplayMode(mode);
      setIsTransitioning(false);
    }, 400); // Animation duration
  };

  useEffect(() => {
    const savedPrefs = localStorage.getItem('privacy_prefs');
    if (savedPrefs) {
      const prefs = JSON.parse(savedPrefs);
      setAllowNet(prefs.allowNet || false);
      setGpuAcceleration(prefs.gpuAcceleration ?? true);
    }
  }, []);

  const toggleNet = (val: boolean) => {
    setAllowNet(val);
    localStorage.setItem('privacy_prefs', JSON.stringify({ allowNet: val, gpuAcceleration }));
  };

  const toggleGpu = (val: boolean) => {
    setGpuAcceleration(val);
    const prefs = JSON.parse(localStorage.getItem('privacy_prefs') || '{}');
    localStorage.setItem('privacy_prefs', JSON.stringify({ ...prefs, gpuAcceleration: val }));
  };

  if (!booted) return null;

  const isMainLayout = displayMode === 'unfolded' || displayMode === 'flex';

  return (
    <div className="flex w-full h-screen items-center justify-center bg-black overflow-hidden relative">
      {/* Background ambient lighting based on display mode */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${displayMode === 'folded' ? 'bg-orange-500/10' : displayMode === 'flex' ? 'bg-purple-500/10' : 'bg-blue-500/10'} blur-[100px] pointer-events-none`}></div>
      
      {/* Phone Hardware Mockup */}
      <div 
        className={`relative overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] bg-[#0a0a0a] flex flex-col text-gray-200 shadow-2xl ring-1 ring-white/10 ${
          displayMode === 'folded' 
            ? 'w-[350px] h-[780px] rounded-[3rem] border-[10px] border-zinc-900 border-x-zinc-800' 
            : 'w-[760px] h-[800px] rounded-[2rem] border-[12px] border-zinc-900 border-x-zinc-800'
        }`}
        style={{
          boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5), 0 25px 50px -12px rgba(0,0,0,0.5)'
        }}
      >
        {displayMode === 'flex' && (
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-black/60 shadow-[0_0_10px_rgba(0,0,0,0.8)] z-[60] pointer-events-none"></div>
        )}
        {/* Hardware details - Camera hole */}
        <div className={`absolute top-2 z-50 bg-black rounded-full transition-all duration-700 ${
            displayMode === 'folded' 
            ? 'left-1/2 -translate-x-1/2 w-4 h-4' 
            : 'right-[20%] w-4 h-4'
        }`}></div>

        {/* Dynamic Overlay during Fold transition */}
        <AnimatePresence>
          {isTransitioning && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center"
            >
              <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-t-2 border-cyan-400 rounded-full animate-spin"></div>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400 animate-pulse">
                   Hinge Motor Active<br/>Syncing Display
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex w-full relative z-10 pt-6"> {/* Padding top to clear camera hole */}
          <Sidebar isOpen={isSidebarOpen && isMainLayout && !isSplitView} displayMode={displayMode} />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
            <TopBar 
              toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
              allowNet={allowNet} 
              toggleNet={toggleNet}
              displayMode={displayMode}
              setDisplayMode={handleDisplayToggle}
              isSplitView={isSplitView}
              setIsSplitView={setIsSplitView}
            />
            <main className="flex-1 overflow-hidden flex relative">
              {/* Primary View */}
              <div className={`flex-1 overflow-auto transition-all duration-700 ${displayMode === 'unfolded' ? 'p-4 md:p-6' : 'p-0 pb-16'} ${isSplitView && isMainLayout ? 'w-1/2 border-r border-white/10' : 'w-full'}`}>
                <Routes>
                  <Route path="/" element={<Dashboard displayMode={displayMode} isSplitView={isSplitView} />} />
                  <Route path="/chat" element={<ChatCenter allowNet={allowNet} displayMode={displayMode} gpuAcceleration={gpuAcceleration} />} />
                  <Route path="/registry" element={<ModelRegistry />} />
                  <Route path="/memory" element={<MemoryVault />} />
                  <Route path="/training" element={<TrainingCore />} />
                  <Route path="/graph" element={<KnowledgeGraph />} />
                  <Route path="/skills" element={<SkillRegistry />} />
                  <Route path="/wiki" element={<WikiLLM />} />
                  <Route path="/prompt-lab" element={<PromptLab gpuAcceleration={gpuAcceleration} />} />
                  <Route path="/scheduler" element={<Scheduler />} />
                  <Route path="/archives" element={<ArchiveVault />} />
                  <Route path="/logs" element={<SystemLogs />} />
                  <Route path="/phoneops" element={<PhoneOps />} />
                  <Route path="/settings" element={<Settings 
                    allowNet={allowNet} 
                    setAllowNet={toggleNet} 
                    gpuAcceleration={gpuAcceleration}
                    setGpuAcceleration={toggleGpu}
                    displayMode={displayMode} 
                    setDisplayMode={handleDisplayToggle} 
                  />} />
                </Routes>
              </div>

              {/* Secondary Split View (Memory/Registry Reference) */}
              {isSplitView && isMainLayout && (
                <div className="w-1/2 overflow-auto p-4 md:p-6 bg-black/60 backdrop-blur-md animate-in slide-in-from-right duration-500 border-l border-white/10 shadow-2xl">
                   <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                     <h3 className="text-xs font-black uppercase tracking-[0.3em] text-blue-400">Memory Vault Reference</h3>
                     <button onClick={() => setIsSplitView(false)} className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-md">
                        <i className="fa-solid fa-xmark"></i>
                     </button>
                   </div>
                   {/* Show Memory Vault by default in split view for context reference */}
                   <MemoryVault />
                </div>
              )}
            </main>
            <PrivacyShield active={!allowNet} />
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => (
  <HashRouter>
    <AppContent />
  </HashRouter>
);

export default App;
