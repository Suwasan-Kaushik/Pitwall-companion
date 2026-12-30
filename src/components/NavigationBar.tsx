import React from 'react';
import { Sparkles, Radio, Star } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { PitWallLogo } from './PitWallLogo';
import { ThemeToggle } from './ThemeToggle';

interface NavigationBarProps {
  onOpenProofCard: () => void;
  onOpenProModal: () => void;
  activeTabTitle: string;
  isProUnlocked?: boolean;
}

export const NavigationBar: React.FC<NavigationBarProps> = ({
  onOpenProofCard,
  onOpenProModal,
  activeTabTitle,
  isProUnlocked = false,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#05070d]/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800/80 px-3 py-2 flex items-center justify-between transition-colors duration-200">
      {/* Brand & Subtitle */}
      <div className="flex items-center gap-2">
        <PitWallLogo className="w-8 h-8 rounded-xl shadow-glow-red/25 shrink-0" />
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm font-black text-slate-900 dark:text-white tracking-wider uppercase font-sans">
              PitWall<span className="text-racing-red">.</span>
            </h1>
            {/* Subtle "PitWall PRO ⭐" button */}
            <button
              onClick={() => {
                triggerHaptic('selection');
                onOpenProModal();
              }}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[9px] font-extrabold hover:brightness-110 active:scale-95 transition shadow-sm ${
                isProUnlocked
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 border-amber-400 shadow-glow-gold'
                  : 'bg-gradient-to-r from-amber-500/15 to-yellow-500/15 dark:from-amber-500/20 dark:to-yellow-500/20 border-amber-500/35 dark:border-amber-500/40 text-amber-700 dark:text-amber-300'
              }`}
              title={isProUnlocked ? 'PitWall PRO Active ⭐' : 'View PitWall PRO Suite'}
            >
              <span>PRO</span>
              <Star
                className={`w-2.5 h-2.5 ${
                  isProUnlocked
                    ? 'fill-slate-950 text-slate-950'
                    : 'fill-amber-500 dark:fill-amber-300 text-amber-500 dark:text-amber-300'
                }`}
              />
            </button>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate max-w-[130px] xs:max-w-none">
            {activeTabTitle}
          </p>
        </div>
      </div>

      {/* Right Actions: Theme Toggle (Dark & Bright), F1 LIVE, and Card Generator */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Dark & Bright GUI Option */}
        <ThemeToggle />

        {/* Live Status Indicator */}
        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
          <Radio className="w-2.5 h-2.5 text-emerald-500 dark:text-emerald-400 animate-pulse" />
          <span className="hidden xs:inline">LIVE</span>
        </div>

        {/* Card Exporter Trigger */}
        <button
          onClick={() => {
            triggerHaptic('medium');
            onOpenProofCard();
          }}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold active:scale-95 transition shadow-sm"
          title="Generate 1080x1920 Story Card"
        >
          <Sparkles className="w-3.5 h-3.5 text-racing-cyan" />
          <span className="text-[11px] font-medium hidden xs:inline">Card</span>
        </button>
      </div>
    </header>
  );
};
