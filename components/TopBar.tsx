
import React from 'react';

interface TopBarProps {
  toggleSidebar: () => void;
  allowNet: boolean;
  toggleNet: (val: boolean) => void;
  displayMode: 'folded' | 'unfolded' | 'flex';
  setDisplayMode: (mode: 'folded' | 'unfolded' | 'flex') => void;
  isSplitView: boolean;
  setIsSplitView: (val: boolean) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ 
  toggleSidebar, 
  allowNet, 
  toggleNet, 
  displayMode, 
  setDisplayMode,
  isSplitView,
  setIsSplitView
}) => {
  const getNextDisplayMode = () => {
    if (displayMode === 'unfolded') return 'folded';
    if (displayMode === 'folded') return 'flex';
    return 'unfolded';
  };

  return (
    <header className="h-16 glass border-b border-white/5 flex items-center justify-between px-6 z-10">
      <div className="flex items-center gap-4">
        {(displayMode === 'unfolded' || displayMode === 'flex') && !isSplitView && (
          <button 
            onClick={toggleSidebar}
            className="p-2 hover:bg-white/5 rounded-md text-gray-400 transition-colors"
          >
            <i className="fa-solid fa-bars"></i>
          </button>
        )}
        <div className="flex items-center gap-3">
          {(displayMode === 'unfolded' || displayMode === 'flex') && (
            <button 
              onClick={() => setIsSplitView(!isSplitView)}
              className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full border transition-all ${isSplitView ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'hover:bg-white/5 border-white/10 text-gray-500'}`}
            >
              <i className="fa-solid fa-columns text-[10px]"></i>
              <span className="text-[10px] uppercase font-bold">Split</span>
            </button>
          )}
          <div className="hidden lg:flex items-center gap-2">
            <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-500 border border-yellow-500/30 rounded text-[9px] font-black uppercase tracking-widest" title="Simulated prototype UI">
              PROTOTYPE
            </span>
            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded text-[9px] font-black uppercase tracking-widest" title="Target platform">
              Native Android Planned
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className={`flex ${displayMode === 'folded' ? 'flex-col items-end gap-2' : 'items-center gap-4'}`}>
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-black uppercase tracking-tighter ${allowNet ? 'text-red-400' : 'text-blue-400'}`}>
              {allowNet ? 'NET_ON' : 'AIR_GAP'}
            </span>
            <button 
              onClick={() => toggleNet(!allowNet)}
              className={`w-10 h-5 rounded-full relative transition-colors ${allowNet ? 'bg-red-500' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 ${allowNet ? 'translate-x-5' : ''}`}></div>
            </button>
          </div>

          <button 
            onClick={() => setDisplayMode(getNextDisplayMode())}
            className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full border transition-all ${displayMode === 'unfolded' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : displayMode === 'flex' ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'bg-orange-500/10 border-orange-500/30 text-orange-400'}`}
          >
            <i className={`fa-solid ${displayMode === 'unfolded' ? 'fa-expand' : displayMode === 'flex' ? 'fa-laptop' : 'fa-compress'} text-[10px]`}></i>
            <span className="text-[10px] uppercase font-bold">{displayMode === 'unfolded' ? 'Main' : displayMode === 'flex' ? 'Flex Mode' : 'Cover'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
