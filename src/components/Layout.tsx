import React, { ReactNode } from 'react';
import { NavigationBar } from './NavigationBar';
import { TabBar } from './TabBar';
import { AppTab } from '../types';

interface LayoutProps {
  children: ReactNode;
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenProofCard: () => void;
  onOpenProModal: () => void;
  isProUnlocked?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  currentTab,
  onSelectTab,
  onOpenProofCard,
  onOpenProModal,
  isProUnlocked = false,
}) => {
  const getTabTitle = () => {
    switch (currentTab) {
      case 'hub':
        return 'Calendar & Session Replay';
      case 'timing':
        return 'Live Timing & TV Delay Sync';
      case 'ghost':
        return 'Telemetry Ghost Battle';
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-200 dark:bg-[#05070d] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black transition-colors duration-200"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      {/* Mobile-optimized viewport container */}
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col min-h-screen relative shadow-2xl bg-slate-50 dark:bg-[#070b14] border-x border-slate-200 dark:border-slate-900/60 transition-colors duration-200">
        {/* Navigation Bar */}
        <NavigationBar
          onOpenProofCard={onOpenProofCard}
          onOpenProModal={onOpenProModal}
          activeTabTitle={getTabTitle()}
          isProUnlocked={isProUnlocked}
        />

        {/* Scrollable Content Body with bottom clearance for TabBar */}
        <main className="flex-1 px-4 pt-3 pb-24 overflow-y-auto overflow-x-hidden">
          {children}
        </main>

        {/* TabBar */}
        <TabBar currentTab={currentTab} onSelectTab={onSelectTab} />
      </div>
    </div>
  );
};
