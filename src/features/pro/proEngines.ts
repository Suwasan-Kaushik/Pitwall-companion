import { DriverTimingEntry } from '../../types';
import { MOCK_TIMING_TOWER } from '../../services/api/mockData';

// -------------------------------------------------------------
// 1. Live Undercut & Pit-Exit Radar Engine
// -------------------------------------------------------------

export interface PitExitRadarResult {
  driverCode: string;
  driverNumber: number;
  currentPosition: number;
  projectedPosition: number;
  positionDelta: number; // e.g., -3 (drops 3 spots) or 0
  pitLossSeconds: number;
  projectedGapToLeaderSec: number;
  carAhead: {
    code: string;
    number: number;
    teamColor: string;
    gapSec: number;
  } | null;
  carBehind: {
    code: string;
    number: number;
    teamColor: string;
    gapSec: number;
  } | null;
  cleanAir: boolean;
  trafficStatus: 'clean' | 'moderate' | 'heavy';
  undercutPotential: 'high' | 'medium' | 'low';
  recommendation: string;
}

/**
 * Parses gap strings like "LEADER", "+1.284", "+1 LAP", or "-" into seconds
 */
export function parseGapToSeconds(gapStr: string, position: number): number {
  if (!gapStr || gapStr === 'LEADER' || gapStr === '-') return 0;
  if (gapStr.includes('LAP')) {
    const laps = parseInt(gapStr.replace(/\D/g, ''), 10) || 1;
    return 74.0 * laps + (position - 1) * 1.5;
  }
  const clean = gapStr.replace('+', '').trim();
  const val = parseFloat(clean);
  return isNaN(val) ? (position - 1) * 2.5 : val;
}

/**
 * Calculates live undercut & pit-exit radar
 * Determines where a driver will re-emerge in traffic after a pit stop
 */
export function calculatePitExitRadar(
  driverCode: string,
  pitLossSeconds: number = 21.5,
  timingTower: DriverTimingEntry[] = MOCK_TIMING_TOWER
): PitExitRadarResult {
  const targetDriver =
    timingTower.find(
      (d) => d.name_acronym === driverCode || String(d.driver_number) === driverCode
    ) || timingTower[0];

  const currentPos = targetDriver.position;
  const currentGapToLeader = parseGapToSeconds(targetDriver.gap_to_leader, currentPos);
  const projectedGapToLeader = Number((currentGapToLeader + pitLossSeconds).toFixed(2));

  // Build field of other cars with their gap to leader
  const otherCars = timingTower
    .filter((d) => d.name_acronym !== targetDriver.name_acronym)
    .map((d) => ({
      code: d.name_acronym,
      number: d.driver_number,
      teamColor: d.team_color,
      currentPos: d.position,
      gapSec: parseGapToSeconds(d.gap_to_leader, d.position),
    }))
    .sort((a, b) => a.gapSec - b.gapSec);

  // Find where the driver slots in based on projected gap
  let projectedPos = 1;
  for (const car of otherCars) {
    if (projectedGapToLeader > car.gapSec) {
      projectedPos++;
    } else {
      break;
    }
  }

  // Car directly ahead in the projected field
  const carAheadObj =
    projectedPos > 1 && otherCars[projectedPos - 2]
      ? {
          code: otherCars[projectedPos - 2].code,
          number: otherCars[projectedPos - 2].number,
          teamColor: otherCars[projectedPos - 2].teamColor,
          gapSec: Number(
            Math.abs(projectedGapToLeader - otherCars[projectedPos - 2].gapSec).toFixed(2)
          ),
        }
      : null;

  // Car directly behind in the projected field
  const carBehindObj =
    otherCars[projectedPos - 1]
      ? {
          code: otherCars[projectedPos - 1].code,
          number: otherCars[projectedPos - 1].number,
          teamColor: otherCars[projectedPos - 1].teamColor,
          gapSec: Number(
            Math.abs(otherCars[projectedPos - 1].gapSec - projectedGapToLeader).toFixed(2)
          ),
        }
      : null;

  const gapAhead = carAheadObj ? carAheadObj.gapSec : 99;
  const cleanAir = gapAhead >= 2.0;
  const trafficStatus: 'clean' | 'moderate' | 'heavy' =
    gapAhead >= 2.2 ? 'clean' : gapAhead >= 1.0 ? 'moderate' : 'heavy';

  let undercutPotential: 'high' | 'medium' | 'low' = 'medium';
  let recommendation = `Re-emerges in ${trafficStatus} air`;

  if (cleanAir) {
    undercutPotential = 'high';
    recommendation = carAheadObj
      ? `Clear air window (${carAheadObj.gapSec}s behind ${carAheadObj.code}). High undercut viability!`
      : 'P1 re-emergence in clear track air!';
  } else if (trafficStatus === 'heavy') {
    undercutPotential = 'low';
    recommendation = `High traffic risk! Drops within DRS range (${carAheadObj?.gapSec}s) of ${carAheadObj?.code}.`;
  } else {
    undercutPotential = 'medium';
    recommendation = `Moderate gap (${carAheadObj?.gapSec}s). Push on out-lap to avoid dirty air wake.`;
  }

  return {
    driverCode: targetDriver.name_acronym,
    driverNumber: targetDriver.driver_number,
    currentPosition: currentPos,
    projectedPosition: projectedPos,
    positionDelta: currentPos - projectedPos,
    pitLossSeconds,
    projectedGapToLeaderSec: projectedGapToLeader,
    carAhead: carAheadObj,
    carBehind: carBehindObj,
    cleanAir,
    trafficStatus,
    undercutPotential,
    recommendation,
  };
}

// -------------------------------------------------------------
// 2. Multi-Lap Stint & Tire Degradation Analyzer
// -------------------------------------------------------------

export const FUEL_BURN_EFFECT_PER_LAP = 0.055; // ~0.055s gained per lap as fuel burns off

export interface CatchPredictionResult {
  targetCode: string;
  chaserCode: string;
  currentGap: number;
  currentLap: number;
  totalLaps: number;
  paceAdvantageSec: number;
  fuelCorrectedAdvantageSec: number;
  lapsToCatch: number;
  predictedCatchLap: number;
  drsWindowLap: number;
  willCatchBeforeEnd: boolean;
  lapsRemaining: number;
  tireWearSummary: {
    targetDegPerLap: number;
    chaserDegPerLap: number;
    degDelta: number;
  };
}

/**
 * Calculates multi-lap catch projection and fuel-corrected pace
 */
export function calculateCatchProjection(
  targetCode: string,
  chaserCode: string,
  currentGap: number = 3.8,
  currentLap: number = 52,
  totalLaps: number = 78,
  targetTireAge: number = 32,
  chaserTireAge: number = 8
): CatchPredictionResult {
  const lapsRemaining = Math.max(1, totalLaps - currentLap);

  // Tire degradation modeling: older tires degrade faster (~0.003s extra per lap of age)
  const baseTireDeg = 0.045;
  const targetDegPerLap = Number((baseTireDeg + targetTireAge * 0.003).toFixed(3));
  const chaserDegPerLap = Number((baseTireDeg + chaserTireAge * 0.002).toFixed(3));
  const degDelta = Number((targetDegPerLap - chaserDegPerLap).toFixed(3));

  // Raw pace advantage (chaser typically 0.2s - 0.7s faster in typical chase situations)
  const rawPaceAdvantage = Math.max(0.1, 0.35 + degDelta);

  // Fuel-corrected pace advantage
  // As fuel burns off, the faster car can exploit higher mechanical grip
  const fuelBurnCorrection = Number((FUEL_BURN_EFFECT_PER_LAP * 0.4).toFixed(3));
  const fuelCorrectedAdvantageSec = Number(
    (rawPaceAdvantage + fuelBurnCorrection).toFixed(3)
  );

  // Laps to close the entire gap
  const lapsToCatch = Math.ceil(currentGap / fuelCorrectedAdvantageSec);
  const predictedCatchLap = currentLap + lapsToCatch;

  // Laps to enter the 1.0s DRS window
  const gapToDrs = Math.max(0, currentGap - 1.0);
  const lapsToDrs = Math.ceil(gapToDrs / fuelCorrectedAdvantageSec);
  const drsWindowLap = currentLap + lapsToDrs;

  const willCatchBeforeEnd = predictedCatchLap <= totalLaps;

  return {
    targetCode,
    chaserCode,
    currentGap,
    currentLap,
    totalLaps,
    paceAdvantageSec: Number(rawPaceAdvantage.toFixed(3)),
    fuelCorrectedAdvantageSec,
    lapsToCatch,
    predictedCatchLap,
    drsWindowLap,
    willCatchBeforeEnd,
    lapsRemaining,
    tireWearSummary: {
      targetDegPerLap,
      chaserDegPerLap,
      degDelta,
    },
  };
}

// -------------------------------------------------------------
// 3. Pro Telemetry & Export Settings Store
// -------------------------------------------------------------

export interface ProSettings {
  showRpmShiftPoints: boolean;
  showDrsZones: boolean;
  watermarkFreeExport: boolean;
}

export const DEFAULT_PRO_SETTINGS: ProSettings = {
  showRpmShiftPoints: true,
  showDrsZones: true,
  watermarkFreeExport: true,
};

const PRO_UNLOCKED_KEY = 'pitwall_pro_unlocked';
const PRO_SETTINGS_KEY = 'pitwall_pro_settings';

export function getProUnlockedState(): boolean {
  try {
    return localStorage.getItem(PRO_UNLOCKED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setProUnlockedState(unlocked: boolean): void {
  try {
    localStorage.setItem(PRO_UNLOCKED_KEY, unlocked ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function getProSettings(): ProSettings {
  try {
    const raw = localStorage.getItem(PRO_SETTINGS_KEY);
    if (!raw) return DEFAULT_PRO_SETTINGS;
    return { ...DEFAULT_PRO_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PRO_SETTINGS;
  }
}

export function saveProSettings(updates: Partial<ProSettings>): ProSettings {
  try {
    const current = getProSettings();
    const next = { ...current, ...updates };
    localStorage.setItem(PRO_SETTINGS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return DEFAULT_PRO_SETTINGS;
  }
}
