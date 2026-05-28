
import React from 'react';

export const PrivacyShield: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div className="absolute top-2 right-4 pointer-events-none z-50">
      <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full animate-pulse">
        <i className="fa-solid fa-shield-halved text-[10px] text-blue-400"></i>
        <span className="text-[9px] uppercase font-bold text-blue-400 tracking-tighter">Local Isolation Active</span>
      </div>
    </div>
  );
};
