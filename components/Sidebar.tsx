
import React from 'react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
  displayMode?: 'folded' | 'unfolded';
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, displayMode = 'unfolded' }) => {
  const isFolded = displayMode === 'folded';
  const primaryNavItems = [
    { path: '/', icon: 'fa-gauge-high', label: 'Overview' },
    { path: '/chat', icon: 'fa-users-gear', label: 'Chat' },
    { path: '/registry', icon: 'fa-cube', label: 'Models' },
    { path: '/memory', icon: 'fa-brain', label: 'Memory' },
    { path: '/logs', icon: 'fa-terminal', label: 'Logs' },
    { path: '/settings', icon: 'fa-gear', label: 'Settings' },
  ];

  const secondaryNavItems = [
    { path: '/prompt-lab', icon: 'fa-vial-virus', label: 'Prompt Lab' },
    { path: '/scheduler', icon: 'fa-calendar-check', label: 'Scheduler' },
    { path: '/archives', icon: 'fa-box-archive', label: 'Archive' },
    { path: '/skills', icon: 'fa-microchip', label: 'Skills' },
    { path: '/phoneops', icon: 'fa-mobile-screen', label: 'PhoneOps' },
    { path: '/wiki', icon: 'fa-book-open-reader', label: 'Wiki' },
    { path: '/graph', icon: 'fa-diagram-project', label: 'Graph' },
    { path: '/training', icon: 'fa-dna', label: 'Training' },
  ];

  return (
    <aside className={`
      ${isFolded ? 'fixed bottom-0 left-0 right-0 h-16 w-full border-t flex-row z-50 bg-[#0a0a0a]/90 backdrop-blur-xl pb-safe' : `h-full border-r ${isOpen ? 'w-64' : 'w-20'} flex-col overflow-y-auto overflow-x-hidden`}
      border-white/5 transition-all duration-300 ease-in-out flex z-20
    `}>
      {!isFolded && (
        <div className="p-6 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-xl z-10">
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="min-w-[40px] h-10 bg-cyan-400 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.3)] group-hover:scale-105 transition-transform">
              <i className="fa-solid fa-bolt-lightning text-black"></i>
            </div>
            {isOpen && (
               <div className="animate-in fade-in transition-all whitespace-nowrap">
                 <h2 className="text-sm font-black text-white tracking-widest leading-none">VERIS CORE</h2>
                 <p className="text-[8px] text-cyan-400 font-bold uppercase tracking-widest mt-1">v2.4.1 SECURE</p>
               </div>
            )}
          </div>
        </div>
      )}

      <nav className={`flex-1 ${isFolded ? 'flex flex-row items-center justify-between w-full px-2 overflow-hidden' : 'px-3 space-y-1 mb-6'}`}>
        {primaryNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center transition-all group shrink-0
              ${isFolded ? 'flex-col gap-1 p-1 flex-1 rounded-xl items-center justify-center' : 'gap-4 px-4 py-3 rounded-2xl'}
              ${isActive ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}
              ${isActive && !isFolded ? 'bg-cyan-500/10 border border-cyan-500/20 shadow-[inset_0_0_20px_rgba(34,211,238,0.05)]' : 'border border-transparent'}
              ${isActive && isFolded ? 'bg-white/5 relative after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-cyan-400 after:rounded-full' : ''}
            `}
          >
            <i className={`fa-solid ${item.icon} ${isFolded ? 'text-lg' : 'w-5 text-center text-sm'} transition-transform ${isFolded && 'group-active:scale-95'}`}></i>
            {((isOpen && !isFolded) || isFolded) && (
              <span className={`font-black uppercase whitespace-nowrap ${isFolded ? 'text-[8px] tracking-tighter mt-0.5' : 'tracking-widest text-[10px]'}`}>
                {item.label}
              </span>
            )}
          </NavLink>
        ))}
        
        {!isFolded && (
          <div className="mt-8 mb-2 px-4">
            {isOpen ? <h3 className="text-[10px] uppercase font-black tracking-widest text-gray-600 mb-2 whitespace-nowrap select-none">Labs / Experimental</h3> : <div className="h-px bg-white/10 my-4" />}
            <div className="space-y-1">
              {secondaryNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center transition-all group gap-4 px-4 py-3 rounded-2xl shrink-0
                    ${isActive ? 'text-purple-400' : 'text-gray-600 hover:text-gray-400'}
                    ${isActive ? 'bg-purple-500/10 border border-purple-500/20' : 'border border-transparent'}
                  `}
                >
                  <i className={`fa-solid ${item.icon} w-5 text-center text-sm`}></i>
                  {isOpen && (
                    <span className="font-black uppercase tracking-widest text-[10px] whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      {!isFolded && (
        <div className="p-6 mt-auto sticky bottom-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/90 to-transparent pt-12 z-10 hidden sm:block">
          <div className="flex items-center gap-4 px-2">
            <div className="min-w-[36px] h-9 rounded-full border border-white/10 overflow-hidden bg-black/40 shadow-xl">
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=torrey" alt="User" />
            </div>
            {isOpen && (
              <div className="flex-1 overflow-hidden">
                <p className="text-[10px] font-black text-white leading-none truncate uppercase tracking-tighter">Torrey.Sec</p>
                <p className="text-[7px] text-gray-600 font-bold uppercase tracking-widest mt-1">Admin Presence</p>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
