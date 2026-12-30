import { describe, it, expect, vi, beforeEach } from 'vitest';
import { openF1Service } from './openf1';

describe('Unit Test: OpenF1 Service & API Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches meetings and returns fallback on network error or offline', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network Offline'));
    const meetings = await openF1Service.getMeetings(2024);
    expect(meetings).toBeDefined();
    expect(meetings.length).toBeGreaterThan(0);
    expect(meetings[0]).toHaveProperty('meeting_name');
  });

  it('fetches sessions and falls back to cached fixtures', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Timeout'));
    const sessions = await openF1Service.getSessions(9515);
    expect(sessions).toBeDefined();
    expect(sessions.length).toBeGreaterThan(0);
    expect(sessions[0]).toHaveProperty('session_name');
  });

  it('fetches laps with fallback', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({}),
    } as Response);
    const laps = await openF1Service.getLaps(9515, 52);
    expect(laps).toBeDefined();
    expect(laps.length).toBeGreaterThan(0);
    expect(laps[0]).toHaveProperty('lap_duration');
  });

  it('fetches car data for specific driver', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network Offline'));
    const carData = await openF1Service.getCarData(9515, 16);
    expect(carData).toBeDefined();
    expect(carData.length).toBeGreaterThan(0);
    expect(carData[0]).toHaveProperty('speed');
    expect(carData[0]).toHaveProperty('rpm');
  });

  it('provides available drivers list with key metadata', () => {
    const drivers = openF1Service.getAvailableDrivers();
    expect(drivers.length).toBeGreaterThanOrEqual(8);
    const ver = drivers.find((d) => d.code === 'VER');
    expect(ver).toBeDefined();
    expect(ver?.name).toBe('Max Verstappen');
    expect(ver?.team).toBe('Red Bull Racing');
  });

  it('generates paired ghost telemetry for driver duels', async () => {
    const result = await openF1Service.getGhostTelemetry('HAM', 'VER');
    expect(result.driverA.name_acronym).toBe('HAM');
    expect(result.driverB.name_acronym).toBe('VER');
    expect(result.driverA.telemetry.length).toBeGreaterThan(0);
    expect(result.driverB.telemetry.length).toBeGreaterThan(0);
  });
});
