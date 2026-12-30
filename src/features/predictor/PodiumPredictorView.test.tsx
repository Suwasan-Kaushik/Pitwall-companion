import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PodiumPredictorView } from './PodiumPredictorView';
import { MOCK_GRANDS_PRIX } from '../../services/api/mockData';

describe('PodiumPredictorView Component Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders header, countdown, pedestals, and action buttons', () => {
    render(<PodiumPredictorView grandPrix={MOCK_GRANDS_PRIX[0]} />);

    expect(screen.getByText(/Podium Predictor/i)).toBeInTheDocument();
    expect(screen.getByText('Monaco Grand Prix')).toBeInTheDocument();
    expect(screen.getByText(/Pick P1 Winner/i)).toBeInTheDocument();
    expect(screen.getByText(/Pick P2/i)).toBeInTheDocument();
    expect(screen.getByText(/Pick P3/i)).toBeInTheDocument();
    expect(screen.getByText('Shake to Pick')).toBeInTheDocument();
    expect(screen.getByText('Export Card')).toBeInTheDocument();
  });

  it('opens driver picker bottom sheet when tapping a pedestal and selects a driver', async () => {
    render(<PodiumPredictorView grandPrix={MOCK_GRANDS_PRIX[0]} />);

    // Tap P1 pedestal
    const pickP1Btn = screen.getByText(/Pick P1 Winner/i);
    fireEvent.click(pickP1Btn);

    // Driver bottom sheet should open with active drivers
    expect(screen.getByText(/Select Race Winner/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search driver/i)).toBeInTheDocument();

    // Select Charles Leclerc (LEC)
    const lecDriverBtn = screen.getByText('Charles Leclerc');
    fireEvent.click(lecDriverBtn);

    // Sheet closes and P1 shows LEC
    await waitFor(() => {
      expect(screen.queryByText(/Select Race Winner/i)).not.toBeInTheDocument();
      expect(screen.getByText('LEC')).toBeInTheDocument();
    });
  });

  it('quick randomize populates all 3 podium spots and enables lock-in', async () => {
    render(<PodiumPredictorView grandPrix={MOCK_GRANDS_PRIX[0]} />);

    const shakeBtn = screen.getByText('Shake to Pick');
    fireEvent.click(shakeBtn);

    // Lock in button should now be enabled
    const lockBtn = screen.getByRole('button', { name: /Lock In Podium Picks/i });
    expect(lockBtn).toBeEnabled();

    // Click lock in
    fireEvent.click(lockBtn);

    await waitFor(() => {
      expect(screen.getAllByText(/Picks Locked/i).length).toBeGreaterThan(0);
    });
  });

  it('toggles post-race celebratory outcome mode and calculates scores', async () => {
    render(<PodiumPredictorView grandPrix={MOCK_GRANDS_PRIX[0]} />);

    const modeToggle = screen.getByText('Pre-Race Mode');
    fireEvent.click(modeToggle);

    await waitFor(() => {
      expect(screen.getByText('Race Finished')).toBeInTheDocument();
      expect(screen.getByText(/Official Race Outcome/i)).toBeInTheDocument();
      expect(screen.getByText(/Points Earned/i)).toBeInTheDocument();
    });
  });

  it('opens 1080x1920 social export modal when clicking Export Card', async () => {
    render(<PodiumPredictorView grandPrix={MOCK_GRANDS_PRIX[0]} />);

    const exportBtn = screen.getByText('Export Card');
    fireEvent.click(exportBtn);

    await waitFor(() => {
      expect(screen.getByText(/Podium Proof Card/i)).toBeInTheDocument();
      expect(screen.getByText(/1080x1920 Story Ready/i)).toBeInTheDocument();
      expect(screen.getByText(/Export Prediction Card/i)).toBeInTheDocument();
    });
  });

  it('navigates back to Hub when Back to Hub button is clicked', () => {
    const onBack = vi.fn();
    render(<PodiumPredictorView onBackToHub={onBack} grandPrix={MOCK_GRANDS_PRIX[0]} />);

    const backBtn = screen.getByText('Back to Hub');
    fireEvent.click(backBtn);
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
