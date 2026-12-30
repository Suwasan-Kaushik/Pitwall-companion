import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { triggerHaptic } from '../../utils/haptics';
import { ALL_F1_DRIVERS } from '../../services/api/openf1';

export interface PodiumPrediction {
  p1: string | null;
  p2: string | null;
  p3: string | null;
  isLocked: boolean;
  lockedAt: string | null;
  meetingKey: number;
  sessionKey: number;
}

export interface ScoreItem {
  spot: 'P1' | 'P2' | 'P3';
  predictedCode: string | null;
  actualCode: string;
  points: number;
  status: 'exact' | 'podium' | 'miss';
  label: string;
}

export interface PredictionScoreBreakdown {
  items: ScoreItem[];
  p1Score: number;
  p2Score: number;
  p3Score: number;
  trifectaBonus: number;
  totalPoints: number;
  maxPoints: number;
  isTrifecta: boolean;
  isCalculated: boolean;
}

const STORAGE_KEY = 'pitwall_podium_predictions_v1';

/**
 * Pure scoring calculation function
 * - Exact spot match: +25 points
 * - Podium match wrong position: +10 points
 * - Perfect Podium Trifecta bonus (all 3 correct): +50 bonus points (125 total)
 */
export function calculatePodiumScore(
  prediction: { p1: string | null; p2: string | null; p3: string | null },
  actualPodium: [string, string, string]
): PredictionScoreBreakdown {
  const [act1, act2, act3] = actualPodium;
  const actualSet = new Set(actualPodium);

  const evaluateSpot = (
    spot: 'P1' | 'P2' | 'P3',
    predicted: string | null,
    actual: string
  ): ScoreItem => {
    if (!predicted) {
      return {
        spot,
        predictedCode: null,
        actualCode: actual,
        points: 0,
        status: 'miss',
        label: 'No Pick (+0 pts)',
      };
    }
    if (predicted === actual) {
      return {
        spot,
        predictedCode: predicted,
        actualCode: actual,
        points: 25,
        status: 'exact',
        label: 'Exact Spot (+25 pts)',
      };
    }
    if (actualSet.has(predicted)) {
      return {
        spot,
        predictedCode: predicted,
        actualCode: actual,
        points: 10,
        status: 'podium',
        label: 'Podium Finisher (+10 pts)',
      };
    }
    return {
      spot,
      predictedCode: predicted,
      actualCode: actual,
      points: 0,
      status: 'miss',
      label: 'Missed (+0 pts)',
    };
  };

  const item1 = evaluateSpot('P1', prediction.p1, act1);
  const item2 = evaluateSpot('P2', prediction.p2, act2);
  const item3 = evaluateSpot('P3', prediction.p3, act3);

  const isTrifecta =
    item1.status === 'exact' &&
    item2.status === 'exact' &&
    item3.status === 'exact';
  const trifectaBonus = isTrifecta ? 50 : 0;
  const totalPoints =
    item1.points + item2.points + item3.points + trifectaBonus;

  return {
    items: [item1, item2, item3],
    p1Score: item1.points,
    p2Score: item2.points,
    p3Score: item3.points,
    trifectaBonus,
    totalPoints,
    maxPoints: 125,
    isTrifecta,
    isCalculated: true,
  };
}

function loadAllPredictions(): Record<string, PodiumPrediction> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAllPredictions(data: Record<string, PodiumPrediction>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function usePredictorStore(
  meetingKey: number,
  sessionKey: number,
  raceStartTime?: string,
  actualPodium: [string, string, string] = ['LEC', 'PIA', 'SAI']
) {
  const storeKey = `${meetingKey}_${sessionKey}`;

  const [prediction, setPrediction] = useState<PodiumPrediction>(() => {
    const all = loadAllPredictions();
    return (
      all[storeKey] || {
        p1: null,
        p2: null,
        p3: null,
        isLocked: false,
        lockedAt: null,
        meetingKey,
        sessionKey,
      }
    );
  });

  const predictionRef = useRef<PodiumPrediction>(prediction);
  predictionRef.current = prediction;

  const [simulatedFinish, setSimulatedFinish] = useState<boolean>(false);

  // Sync state if meetingKey/sessionKey changes
  useEffect(() => {
    const all = loadAllPredictions();
    const next = all[storeKey] || {
      p1: null,
      p2: null,
      p3: null,
      isLocked: false,
      lockedAt: null,
      meetingKey,
      sessionKey,
    };
    setPrediction(next);
    predictionRef.current = next;
  }, [storeKey, meetingKey, sessionKey]);

  // Save to localStorage whenever prediction updates
  const persistPrediction = useCallback(
    (updater: PodiumPrediction | ((prev: PodiumPrediction) => PodiumPrediction)) => {
      setPrediction((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        predictionRef.current = next;
        const all = loadAllPredictions();
        all[storeKey] = next;
        saveAllPredictions(all);
        return next;
      });
    },
    [storeKey]
  );

  // Lock-in countdown calculation
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const timeLeft = useMemo(() => {
    if (!raceStartTime) {
      // Default to 4 hours in the future if not provided
      return { hours: 4, minutes: 15, seconds: 30, isExpired: false, isHistorical: false, totalSeconds: 15330 };
    }
    const targetMs = new Date(raceStartTime).getTime();
    const diff = targetMs - now;

    // For historical replays, allow prediction lock-in challenge
    if (diff <= 0) {
      return { hours: 0, minutes: 0, seconds: 0, isExpired: false, isHistorical: true, totalSeconds: 0 };
    }

    const totalSeconds = Math.floor(diff / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { hours, minutes, seconds, isExpired: false, isHistorical: false, totalSeconds };
  }, [raceStartTime, now]);

  const isLocked = prediction.isLocked || (timeLeft.isExpired && !timeLeft.isHistorical);

  // Set pick with strict uniqueness constraint (no duplicate driver in P1, P2, P3)
  const setPick = useCallback(
    (position: 1 | 2 | 3, driverCode: string) => {
      if (isLocked) return;

      triggerHaptic('medium');

      persistPrediction((prev) => {
        let newP1 = prev.p1;
        let newP2 = prev.p2;
        let newP3 = prev.p3;

        // Check if driver was already in another position; if so, swap or clear
        if (position === 1) {
          if (newP2 === driverCode) newP2 = newP1;
          if (newP3 === driverCode) newP3 = newP1;
          newP1 = driverCode;
        } else if (position === 2) {
          if (newP1 === driverCode) newP1 = newP2;
          if (newP3 === driverCode) newP3 = newP2;
          newP2 = driverCode;
        } else if (position === 3) {
          if (newP1 === driverCode) newP1 = newP3;
          if (newP2 === driverCode) newP2 = newP3;
          newP3 = driverCode;
        }

        return {
          ...prev,
          p1: newP1,
          p2: newP2,
          p3: newP3,
        };
      });
    },
    [isLocked, persistPrediction]
  );

  const clearPick = useCallback(
    (position: 1 | 2 | 3) => {
      if (isLocked) return;
      triggerHaptic('light');

      persistPrediction((prev) => ({
        ...prev,
        p1: position === 1 ? null : prev.p1,
        p2: position === 2 ? null : prev.p2,
        p3: position === 3 ? null : prev.p3,
      }));
    },
    [isLocked, persistPrediction]
  );

  // Quick Randomize / Shake to pick 3 unique drivers
  const randomizePicks = useCallback(() => {
    if (isLocked) return;
    triggerHaptic('medium');

    // Pick from top tier drivers + active grid
    const candidateCodes = ALL_F1_DRIVERS.map((d) => d.code);
    const shuffled = [...candidateCodes].sort(() => 0.5 - Math.random());

    persistPrediction((prev) => ({
      ...prev,
      p1: shuffled[0],
      p2: shuffled[1],
      p3: shuffled[2],
    }));
  }, [isLocked, persistPrediction]);

  // Lock in predictions
  const lockInPicks = useCallback(() => {
    const current = predictionRef.current;
    if (!current.p1 || !current.p2 || !current.p3) {
      triggerHaptic('warning');
      return false;
    }
    triggerHaptic('success');
    persistPrediction({
      ...current,
      isLocked: true,
      lockedAt: new Date().toISOString(),
    });
    return true;
  }, [persistPrediction]);

  // Unlock picks (if allowed)
  const unlockPicks = useCallback(() => {
    triggerHaptic('light');
    persistPrediction((prev) => ({
      ...prev,
      isLocked: false,
      lockedAt: null,
    }));
  }, [persistPrediction]);

  // Reset picks
  const resetPicks = useCallback(() => {
    triggerHaptic('light');
    persistPrediction((prev) => ({
      ...prev,
      p1: null,
      p2: null,
      p3: null,
      isLocked: false,
      lockedAt: null,
    }));
  }, [persistPrediction]);

  // Calculated score breakdown
  const scoreBreakdown = useMemo(() => {
    return calculatePodiumScore(prediction, actualPodium);
  }, [prediction, actualPodium]);

  const hasAllPicks = Boolean(prediction.p1 && prediction.p2 && prediction.p3);

  return {
    prediction,
    isLocked,
    timeLeft,
    hasAllPicks,
    scoreBreakdown,
    simulatedFinish,
    setSimulatedFinish,
    setPick,
    clearPick,
    randomizePicks,
    lockInPicks,
    unlockPicks,
    resetPicks,
  };
}
