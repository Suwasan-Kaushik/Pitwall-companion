import { describe, it, expect, beforeEach } from 'vitest';
import {
  parseGapToSeconds,
  calculatePitExitRadar,
  calculateCatchProjection,
  getProUnlockedState,
  setProUnlockedState,
  getProSettings,
  saveProSettings,
  FUEL_BURN_EFFECT_PER_LAP,
} from './proEngines';

describe('PitWall PRO Engines: Race Engineering Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('parseGapToSeconds', () => {
    it('returns 0 for leader or empty gap', () => {
      expect(parseGapToSeconds('LEADER', 1)).toBe(0);
      expect(parseGapToSeconds('-', 1)).toBe(0);
      expect(parseGapToSeconds('', 1)).toBe(0);
    });

    it('correctly parses positive second deltas', () => {
      expect(parseGapToSeconds('+1.284', 2)).toBeCloseTo(1.284, 3);
      expect(parseGapToSeconds('3.500', 3)).toBeCloseTo(3.5, 3);
    });

    it('handles lap down gap strings', () => {
      const gapLap = parseGapToSeconds('+1 LAP', 15);
      expect(gapLap).toBeGreaterThan(70);
    });
  });

  describe('Live Undercut & Pit-Exit Radar', () => {
    it('accurately projects pit re-emergence for P1 driver under normal pit loss', () => {
      const result = calculatePitExitRadar('LEC', 21.5);
      expect(result.driverCode).toBe('LEC');
      expect(result.currentPosition).toBe(1);
      expect(result.pitLossSeconds).toBe(21.5);
      expect(result.projectedPosition).toBeGreaterThan(1);
      expect(result.positionDelta).toBeLessThanOrEqual(0);
      expect(result.trafficStatus).toBeDefined();
      expect(result.recommendation).toBeDefined();
    });

    it('calculates car ahead and car behind relative to projected exit', () => {
      const result = calculatePitExitRadar('PIA', 21.5);
      expect(result.driverCode).toBe('PIA');
      expect(result.projectedPosition).toBeDefined();
      if (result.carAhead) {
        expect(result.carAhead.gapSec).toBeGreaterThanOrEqual(0);
      }
      if (result.carBehind) {
        expect(result.carBehind.gapSec).toBeGreaterThanOrEqual(0);
      }
    });

    it('handles fallback for invalid driver code gracefully', () => {
      const result = calculatePitExitRadar('XYZ', 20.0);
      expect(result.driverCode).toBe('XYZ');
      expect(result.currentPosition).toBe(1);
    });
  });

  describe('Multi-Lap Stint & Catch Projection Analyzer', () => {
    it('predicts catch lap when trailing chaser is faster', () => {
      // 5.0s gap, chaser is 0.5s/lap faster, current lap 50 of 78
      const result = calculateCatchProjection('NOR', 'LEC', 5.0, 50, 78, 0.5);
      expect(result.willCatch).toBe(true);
      expect(result.lapsToCatch).toBeDefined();
      expect(result.estimatedCatchLap).toBeDefined();
      expect(result.estimatedCatchLap!).toBeGreaterThan(50);
      expect(result.estimatedCatchLap!).toBeLessThanOrEqual(78);
      expect(result.fuelCorrectedDelta).toBeCloseTo(0.5 - FUEL_BURN_EFFECT_PER_LAP, 3);
    });

    it('indicates no catch if chaser is slower or pace delta is negative', () => {
      const result = calculateCatchProjection('HAM', 'VER', 4.0, 50, 78, -0.2);
      expect(result.willCatch).toBe(false);
      expect(result.lapsToCatch).toBeNull();
      expect(result.analysis).toContain('falling back');
    });

    it('indicates insufficient laps when faster but gap is too large to close before chequered flag', () => {
      const result = calculateCatchProjection('VER', 'NOR', 25.0, 70, 78, 0.2);
      expect(result.willCatch).toBe(false);
      expect(result.analysis).toContain('Out of laps');
    });
  });

  describe('Pro Settings & Unlock State Storage', () => {
    it('defaults to locked state and can be toggled', () => {
      expect(getProUnlockedState()).toBe(false);
      setProUnlockedState(true);
      expect(getProUnlockedState()).toBe(true);
      setProUnlockedState(false);
      expect(getProUnlockedState()).toBe(false);
    });

    it('stores and retrieves Pro telemetry settings', () => {
      const initial = getProSettings();
      expect(initial.showDrsZones).toBe(true);
      expect(initial.watermarkFreeExport).toBe(true);

      const modified = {
        showDrsZones: false,
        showRpmShiftPoints: true,
        watermarkFreeExport: false,
        telemetryHaptics: false,
        defaultPitLossSec: 23.0,
      };
      saveProSettings(modified);
      const loaded = getProSettings();
      expect(loaded.showDrsZones).toBe(false);
      expect(loaded.defaultPitLossSec).toBe(23.0);
    });
  });
});
