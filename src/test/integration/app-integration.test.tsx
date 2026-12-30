import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../../App';

describe('Integration Test: PitWall Companion Core App Flow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('boots into Timing tab with Live Stream Sync engine active', async () => {
    render(<App />);

    expect(screen.getByText('TV Stream Sync Slider')).toBeInTheDocument();
    expect(screen.getByText('Live Timing & TV Delay Sync')).toBeInTheDocument();
  });

  it('switches between Hub, Timing, and Ghost tabs seamlessly', async () => {
    render(<App />);

    // Switch to Grand Prix Hub
    const hubTab = screen.getByRole('button', { name: /Hub/i });
    fireEvent.click(hubTab);
    expect(screen.getByText('2024 Championship Calendar')).toBeInTheDocument();

    // Switch to Ghost Battle
    const ghostTab = screen.getByRole('button', { name: /Ghost/i });
    fireEvent.click(ghostTab);
    expect(screen.getByText('Ghost Telemetry Duel')).toBeInTheDocument();

    // Switch back to Timing Tower
    const timingTab = screen.getByRole('button', { name: /Timing/i });
    fireEvent.click(timingTab);
    expect(screen.getByText('TV Stream Sync Slider')).toBeInTheDocument();
  });

  it('integrates Hub session replay selection with Timing Tower view', async () => {
    render(<App />);

    // Go to Hub
    fireEvent.click(screen.getByRole('button', { name: /Hub/i }));

    // Select Qualifying session
    fireEvent.click(screen.getByRole('button', { name: /Qualifying/i }));

    // Launch Qualifying PitWall feed
    fireEvent.click(screen.getByRole('button', { name: /Launch Qualifying PitWall Feed/i }));

    // Should switch back to Timing Tower with updated tab
    expect(screen.getByText('Live Timing & TV Delay Sync')).toBeInTheDocument();
    expect(screen.getByText('TV Stream Sync Slider')).toBeInTheDocument();
  });

  it('integrates Timing Tower driver selection with Ghost Battle duel setup', async () => {
    render(<App />);

    // Wait for timing rows to render
    await waitFor(
      () => {
        expect(screen.getByText('LEC')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    // Tap compare button on Charles Leclerc
    const ghostButtons = screen.getAllByTitle(/into Ghost Battle/i);
    fireEvent.click(ghostButtons[0]);

    // Should transition to Ghost Duel tab with LEC selected
    expect(screen.getByText('Ghost Telemetry Duel')).toBeInTheDocument();
    const selects = screen.getAllByRole('combobox');
    expect((selects[0] as HTMLSelectElement).value).toBe('LEC');
  });

  it('opens PRO modal from navigation bar and dismisses properly', async () => {
    render(<App />);

    const proButton = screen.getByRole('button', { name: /PRO/i });
    fireEvent.click(proButton);

    expect(screen.getByText('Formula 1 Race Engineering Suite')).toBeInTheDocument();
    expect(screen.getByText('Pit Radar')).toBeInTheDocument();
    expect(screen.getByText('Re-emergence Position')).toBeInTheDocument();

    // Dismiss
    const closeBtn = screen.getByRole('button', { name: /Close modal/i });
    fireEvent.click(closeBtn);

    expect(screen.queryByText('Formula 1 Race Engineering Suite')).not.toBeInTheDocument();
  });

  it('navigates from Hub into Podium Predictor and returns back to Hub', async () => {
    render(<App />);

    // Go to Hub
    fireEvent.click(screen.getByRole('button', { name: /Hub/i }));
    expect(screen.getByText('Podium Predictor')).toBeInTheDocument();

    // Click Predict button
    fireEvent.click(screen.getByRole('button', { name: /Predict/i }));

    // Should render Podium Predictor view
    expect(screen.getByText('Interactive Podium Picker')).toBeInTheDocument();
    expect(screen.getByText('Back to Hub')).toBeInTheDocument();

    // Click Back to Hub
    fireEvent.click(screen.getByText('Back to Hub'));
    expect(screen.getByText('2024 Championship Calendar')).toBeInTheDocument();
  });
});
