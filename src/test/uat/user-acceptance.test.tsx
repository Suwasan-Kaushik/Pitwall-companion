import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../../App';
import { Share } from '@capacitor/share';
import { openF1Service } from '../../services/api/openf1';

describe('User Acceptance Testing (UAT): Real Fan Journeys', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('UAT-01: F1 Broadcast TV Sync (Fan eliminates spoilers by matching TV delay)', async () => {
    render(<App />);

    // Fan notices default 20s delay, but Sky Sports TV is 28 seconds delayed
    expect(screen.getByText('-20s DELAY')).toBeInTheDocument();

    const plus5Btn = screen.getByTitle('Step forward 5 seconds');
    fireEvent.click(plus5Btn); // 25s

    const plus1Btn = screen.getByTitle('Step forward 1 second');
    fireEvent.click(plus1Btn); // 26s
    fireEvent.click(plus1Btn); // 27s
    fireEvent.click(plus1Btn); // 28s

    expect(screen.getByText('-28s DELAY')).toBeInTheDocument();
    expect(screen.getByText('28s')).toBeInTheDocument();

    // Verify persisted across app restarts
    expect(localStorage.getItem('pitwall_broadcast_delay_sec')).toBe('28');
  });

  it('UAT-02: Telemetry Head-to-Head (Fan analyzes Hamilton vs Verstappen duel)', async () => {
    render(<App />);

    // Fan navigates to Ghost duel
    fireEvent.click(screen.getByRole('button', { name: /Ghost/i }));

    expect(screen.getByText('Ghost Telemetry Duel')).toBeInTheDocument();
    const driverSelects = screen.getAllByRole('combobox');
    expect((driverSelects[0] as HTMLSelectElement).value).toBe('HAM');
    expect((driverSelects[1] as HTMLSelectElement).value).toBe('VER');

    // Wait for telemetry data calculation to load
    await waitFor(() => {
      expect(screen.getByText(/Apex Telemetry Delta/i)).toBeInTheDocument();
    });

    // Fan swaps to analyze from Verstappen's perspective
    const swapBtn = screen.getByTitle('Swap Driver A and B');
    fireEvent.click(swapBtn);

    const swappedSelects = screen.getAllByRole('combobox');
    expect((swappedSelects[0] as HTMLSelectElement).value).toBe('VER');
    expect((swappedSelects[1] as HTMLSelectElement).value).toBe('HAM');
  });

  it('UAT-03: Social Media Proof Card Export (Fan generates and shares verified telemetry)', async () => {
    render(<App />);

    // Go to Ghost Battle
    fireEvent.click(screen.getByRole('button', { name: /Ghost/i }));

    // Tap "Story Card" button
    const storyCardBtn = screen.getByRole('button', { name: /Story Card/i });
    fireEvent.click(storyCardBtn);

    // Verify 1080x1920 Story preview modal opened
    expect(screen.getByText('1080x1920 Story Card')).toBeInTheDocument();
    expect(screen.getByText('Instagram, Reddit & Photos Ready')).toBeInTheDocument();

    // Select highlight preset
    fireEvent.click(screen.getByText('Tunnel Exit Braking Duel'));

    // Trigger share
    HTMLCanvasElement.prototype.toBlob = vi.fn().mockImplementation((cb) => {
      cb(new Blob(['telemetry-proof-card'], { type: 'image/png' }));
    });

    const shareBtn = screen.getByRole('button', { name: /Export Proof Card/i });
    fireEvent.click(shareBtn);

    await waitFor(() => {
      expect(Share.share).toHaveBeenCalled();
    });
  });

  it('UAT-04: Trackside Offline Resilience (App continues operating when internet is lost)', async () => {
    // Simulate network blackout at race track
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('5G signal lost in grandstand'));

    render(<App />);

    // Hub still works via cached Grand Prix data
    fireEvent.click(screen.getByRole('button', { name: /Hub/i }));
    expect(screen.getAllByText('Monaco Grand Prix').length).toBeGreaterThan(0);

    // Timing still works via sliding window simulation
    fireEvent.click(screen.getByRole('button', { name: /Timing/i }));
    await waitFor(() => {
      expect(screen.getByText('LEC')).toBeInTheDocument();
    });

    // Telemetry ghost comparison still works via local fixtures
    const duelData = await openF1Service.getGhostTelemetry('LEC', 'VER');
    expect(duelData.driverA.telemetry.length).toBeGreaterThan(0);
    expect(duelData.driverB.telemetry.length).toBeGreaterThan(0);
  });
});
