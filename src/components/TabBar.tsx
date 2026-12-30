import React from 'react';
import { Compass, ListOrdered, Zap } from 'lucide-react';
import { AppTab } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface TabBarProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

interface TabConfig {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  glowClass: string;
}

const TABS: TabConfig[] = [
  {
    id: 'hub',
    label: 'Hub',
    icon: Compass,
    accentColor: 'text-racing-cyan',
    glowClass: 'shadow-glow-cyan',
  },
  {
    id: 'timing',
    label: 'Timing Tower',
    icon: ListOrdered,
    accentColor: 'text-racing-red',
    glowClass: 'shadow-glow-red',
  },
  {
    id: 'ghost',
    label: 'Ghost Battle',
    icon: Zap,
    accentColor: 'text-racing-gold',
    glowClass: 'shadow-glow-gold',
  },
];

export const TabBar: React.FC<TabBarProps> = ({ currentTab, onSelectTab }) => {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#05070d]/95 backdrop-blur-2xl border-t border-slate-200 dark:border-slate-800/90 transition-colors duration-200"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 12px)',
      }}
    >
      <div className="max-w-md mx-auto px-4 py-2 flex items-center justify-around">
        {TABS.map((tab) => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => {
                triggerHaptic('selection');
                onSelectTab(tab.id);
              }}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-200 active:scale-95 relative ${
                isActive
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300'
              }`}
            >
              {/* Active Pill Glow Bar */}
              {isActive && (
                <span
                  className={`absolute -top-2 w-8 h-1 rounded-full ${
                    tab.id === 'hub'
                      ? 'bg-racing-cyan'
                      : tab.id === 'timing'
                      ? 'bg-racing-red'
                      : 'bg-racing-gold'
                  }`}
                />
              )}

              <div
                className={`p-1 rounded-lg transition-transform ${
                  isActive ? `scale-110 ${tab.accentColor}` : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <span
                className={`text-[10px] tracking-wide mt-0.5 font-medium ${
                  isActive ? 'font-bold text-slate-900 dark:text-white' : ''
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
