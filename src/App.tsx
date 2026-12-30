import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { ProFeaturesDrawer } from './features/pro/ProFeaturesDrawer';
import { getProUnlockedState, getProSettings, ProSettings } from './features/pro/proEngines';
import { HubView } from './features/hub/HubView';
import { TimingTowerView } from './features/timing/TimingTowerView';
import { GhostBattleView } from './features/ghost/GhostBattleView';
import { ProofCardModal } from './features/proofcard/ProofCardModal';
import { PodiumPredictorView } from './features/predictor/PodiumPredictorView';
import { AppTab, F1GrandPrix, SessionType } from './types';
import { triggerHaptic } from './utils/haptics';
import { MOCK_GRANDS_PRIX } from './services/api/mockData';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<AppTab>('timing');
  const [isProofCardOpen, setIsProofCardOpen] = useState<boolean>(false);
  const [isProModalOpen, setIsProModalOpen] = useState<boolean>(false);
  const [isProUnlocked, setIsProUnlocked] = useState<boolean>(() => getProUnlockedState());
  const [proSettings, setProSettings] = useState<ProSettings>(() => getProSettings());
  const [isPredictorActive, setIsPredictorActive] = useState<boolean>(false);
  const [predictorGp, setPredictorGp] = useState<F1GrandPrix>(MOCK_GRANDS_PRIX[0]);
  const [duelDrivers, setDuelDrivers] = useState<{ a: string; b: string }>({ a: 'HAM', b: 'VER' });
  const [activeSessionTitle, setActiveSessionTitle] = useState<string>('2024 Monaco Grand Prix');

  const handleSelectSessionReplay = (gp: F1GrandPrix, sessionType: SessionType) => {
    setActiveSessionTitle(`${gp.name} - ${sessionType}`);
    setIsPredictorActive(false);
    setCurrentTab('timing');
  };

  const handleOpenPredictor = (gp: F1GrandPrix) => {
    setPredictorGp(gp);
    setIsPredictorActive(true);
  };

  const handleSelectDriverForGhost = (driverCode: string) => {
    setDuelDrivers({
      a: driverCode,
      b: driverCode === 'VER' ? 'HAM' : 'VER',
    });
    setIsPredictorActive(false);
    setCurrentTab('ghost');
  };

  const handleOpenProofCardWithDrivers = (driverA: string, driverB: string) => {
    setDuelDrivers({ a: driverA, b: driverB });
    setIsProofCardOpen(true);
  };

  return (
    <Layout
      currentTab={currentTab}
      onSelectTab={(tab) => {
        triggerHaptic('selection');
        setIsPredictorActive(false);
        setCurrentTab(tab);
      }}
      onOpenProofCard={() => {
        triggerHaptic('medium');
        setIsProofCardOpen(true);
      }}
      onOpenProModal={() => {
        triggerHaptic('selection');
        setIsProModalOpen(true);
      }}
      isProUnlocked={isProUnlocked}
    >
      {/* Active Tab View */}
      {currentTab === 'hub' && (
        isPredictorActive ? (
          <PodiumPredictorView
            grandPrix={predictorGp}
            onBackToHub={() => setIsPredictorActive(false)}
          />
        ) : (
          <HubView
            onSelectSessionReplay={handleSelectSessionReplay}
            onOpenPredictor={handleOpenPredictor}
          />
        )
      )}

      {currentTab === 'timing' && (
        <TimingTowerView
          onSelectDriverForGhost={handleSelectDriverForGhost}
          activeGhostDriver={duelDrivers.a}
        />
      )}

      {currentTab === 'ghost' && (
        <GhostBattleView
          initialDriverA={duelDrivers.a}
          initialDriverB={duelDrivers.b}
          onOpenProofCard={handleOpenProofCardWithDrivers}
          isProUnlocked={isProUnlocked}
          proSettings={proSettings}
        />
      )}

      {/* 1080x1920 Story Proof Card Modal */}
      <ProofCardModal
        isOpen={isProofCardOpen}
        onClose={() => setIsProofCardOpen(false)}
        driverACode={duelDrivers.a}
        driverBCode={duelDrivers.b}
        sessionTitle={activeSessionTitle}
        watermarkFree={isProUnlocked && proSettings.watermarkFreeExport}
      />

      {/* PitWall PRO Features Drawer & Monetization Engine */}
      <ProFeaturesDrawer
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
        onProStatusChange={(unlocked, newSettings) => {
          setIsProUnlocked(unlocked);
          setProSettings(newSettings);
        }}
      />
    </Layout>
  );
};

export default App;
