import { describe, it, expect, beforeEach, vi } from 'vitest';
import { calculatePodiumScore, usePredictorStore } from './usePredictorStore';
import { renderHook, act } from '@testing-library/react';

describe('Podium Predictor Scoring Engine (Unit Tests)', () => {
  const actualPodium: [string, string, string] = ['LEC', 'PIA', 'SAI'];

  it('calculates perfect podium trifecta (all 3 exact: +25 each + 50 bonus = 125 pts)', () => {
    const prediction = { p1: 'LEC', p2: 'PIA', p3: 'SAI' };
    const score = calculatePodiumScore(prediction, actualPodium);

    expect(score.p1Score).toBe(25);
    expect(score.p2Score).toBe(25);
    expect(score.p3Score).toBe(25);
    expect(score.trifectaBonus).toBe(50);
    expect(score.totalPoints).toBe(125);
    expect(score.isTrifecta).toBe(true);
  });

  it('calculates podium match but wrong position (+10 pts each, no trifecta)', () => {
    // User picked PIA for P1 (actual P2), LEC for P2 (actual P1), VER for P3 (miss)
    const prediction = { p1: 'PIA', p2: 'LEC', p3: 'VER' };
    const score = calculatePodiumScore(prediction, actualPodium);

    expect(score.p1Score).toBe(10);
    expect(score.p2Score).toBe(10);
    expect(score.p3Score).toBe(0);
    expect(score.trifectaBonus).toBe(0);
    expect(score.totalPoints).toBe(20);
    expect(score.isTrifecta).toBe(false);
  });

  it('calculates mixed exact spot (+25), podium finisher (+10), and miss (0)', () => {
    // P1: LEC (exact -> 25)
    // P2: VER (missed -> 0)
    // P3: PIA (actual P2 -> 10)
    const prediction = { p1: 'LEC', p2: 'VER', p3: 'PIA' };
    const score = calculatePodiumScore(prediction, actualPodium);

    expect(score.p1Score).toBe(25);
    expect(score.p2Score).toBe(0);
    expect(score.p3Score).toBe(10);
    expect(score.totalPoints).toBe(35);
  });

  it('handles empty or incomplete predictions safely', () => {
    const prediction = { p1: 'LEC', p2: null, p3: null };
    const score = calculatePodiumScore(prediction, actualPodium);

    expect(score.p1Score).toBe(25);
    expect(score.p2Score).toBe(0);
    expect(score.p3Score).toBe(0);
    expect(score.totalPoints).toBe(25);
  });
});

describe('usePredictorStore Hook (State & Persistence Tests)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with null picks and unlocked state', () => {
    const { result } = renderHook(() =>
      usePredictorStore(9515, 9515, '2026-11-20T14:00:00Z', ['LEC', 'PIA', 'SAI'])
    );

    expect(result.current.prediction.p1).toBeNull();
    expect(result.current.prediction.p2).toBeNull();
    expect(result.current.prediction.p3).toBeNull();
    expect(result.current.isLocked).toBe(false);
    expect(result.current.hasAllPicks).toBe(false);
  });

  it('enforces driver uniqueness: selecting same driver swaps or replaces existing spot', () => {
    const { result } = renderHook(() =>
      usePredictorStore(9515, 9515, '2026-11-20T14:00:00Z', ['LEC', 'PIA', 'SAI'])
    );

    act(() => {
      result.current.setPick(1, 'VER');
    });
    expect(result.current.prediction.p1).toBe('VER');

    // Pick VER for P2; P1 should swap with previous P2 (null)
    act(() => {
      result.current.setPick(2, 'VER');
    });
    expect(result.current.prediction.p2).toBe('VER');
    expect(result.current.prediction.p1).toBeNull();

    // Pick NOR for P1, and HAM for P3
    act(() => {
      result.current.setPick(1, 'NOR');
      result.current.setPick(3, 'HAM');
    });
    expect(result.current.prediction.p1).toBe('NOR');
    expect(result.current.prediction.p2).toBe('VER');
    expect(result.current.prediction.p3).toBe('HAM');

    // Swapping: Pick HAM for P1; P3 becomes NOR
    act(() => {
      result.current.setPick(1, 'HAM');
    });
    expect(result.current.prediction.p1).toBe('HAM');
    expect(result.current.prediction.p3).toBe('NOR');
  });

  it('quick randomize generates 3 distinct drivers', () => {
    const { result } = renderHook(() =>
      usePredictorStore(9515, 9515, '2026-11-20T14:00:00Z', ['LEC', 'PIA', 'SAI'])
    );

    act(() => {
      result.current.randomizePicks();
    });

    const { p1, p2, p3 } = result.current.prediction;
    expect(p1).toBeTruthy();
    expect(p2).toBeTruthy();
    expect(p3).toBeTruthy();
    expect(p1).not.toBe(p2);
    expect(p2).not.toBe(p3);
    expect(p1).not.toBe(p3);
    expect(result.current.hasAllPicks).toBe(true);
  });

  it('locks in picks and persists state across remounts', () => {
    const { result, unmount } = renderHook(() =>
      usePredictorStore(9515, 9515, '2026-11-20T14:00:00Z', ['LEC', 'PIA', 'SAI'])
    );

    act(() => {
      result.current.setPick(1, 'LEC');
      result.current.setPick(2, 'PIA');
      result.current.setPick(3, 'SAI');
    });

    act(() => {
      const success = result.current.lockInPicks();
      expect(success).toBe(true);
    });

    expect(result.current.isLocked).toBe(true);
    expect(result.current.prediction.lockedAt).toBeTruthy();

    unmount();

    // Remount hook with same session key - should load from localStorage
    const { result: remounted } = renderHook(() =>
      usePredictorStore(9515, 9515, '2026-11-20T14:00:00Z', ['LEC', 'PIA', 'SAI'])
    );

    expect(remounted.current.prediction.p1).toBe('LEC');
    expect(remounted.current.prediction.p2).toBe('PIA');
    expect(remounted.current.prediction.p3).toBe('SAI');
    expect(remounted.current.isLocked).toBe(true);
  });
});
