import React from 'react';
import { BroadcastSyncEngine } from './BroadcastSyncEngine';

interface TimingTowerViewProps {
  onSelectDriverForGhost?: (driverCode: string) => void;
  activeGhostDriver?: string;
}

export const TimingTowerView: React.FC<TimingTowerViewProps> = ({
  onSelectDriverForGhost,
  activeGhostDriver,
}) => {
  return (
    <BroadcastSyncEngine
      onSelectDriverForGhost={onSelectDriverForGhost}
      activeGhostDriver={activeGhostDriver}
    />
  );
};
