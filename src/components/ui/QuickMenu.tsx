import React, { useState } from 'react';
import { HelpCircle, X, Keyboard, Command } from 'lucide-react';
import { sound } from '../../utils/soundEngine';

export const QuickMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {isOpen ? (
        <div className="glass-panel-glow p-5 rounded-2xl border border-white/20 w-72 text-xs font-mono-code text-white shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
            <div className="flex items-center gap-2 text-[#6ee7d8] font-bold">
              <Keyboard size={14} />
              <span>KEYBOARD SHORTCUTS</span>
            </div>
            <button
              onClick={() => { sound.playClick(600); setIsOpen(false); }}
              className="text-white/50 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-2 text-white/80">
            <div className="flex justify-between">
              <span className="text-white/50">SCROLL / ARROWS</span>
              <span>Navigate Story</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">KEY 1 - 7</span>
              <span>Jump Chapters</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">KEY ` / T</span>
              <span>Open Terminal</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">KEY L</span>
              <span>Toggle Lamp</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">KEY M</span>
              <span>Mute / Synth</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">KEY C</span>
              <span>Camera Orbit</span>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => { sound.playClick(1000); setIsOpen(true); }}
          className="p-3 rounded-full glass-panel border border-white/15 hover:border-[#6ee7d8] text-white/60 hover:text-[#6ee7d8] shadow-lg transition-all cursor-pointer"
          title="Keyboard Navigation Shortcuts"
        >
          <HelpCircle size={18} />
        </button>
      )}
    </div>
  );
};
