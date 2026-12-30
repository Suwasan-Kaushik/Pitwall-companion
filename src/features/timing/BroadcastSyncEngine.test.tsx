import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BroadcastSyncEngine } from './BroadcastSyncEngine';

describe('Functional Test (FT): BroadcastSyncEngine', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders slider calibrator with default 20s delay', async () => {
    render(<BroadcastSyncEngine />);

    expect(screen.getByText('TV Stream Sync Slider')).toBeInTheDocument();
    expect(screen.getByText('-20s DELAY')).toBeInTheDocument();
    expect(screen.getByText('20s')).toBeInTheDocument();
  });

  it('adjusts broadcast delay using micro-step buttons', async () => {
    render(<BroadcastSyncEngine />);

    // Click -5s button
    const minus5Btn = screen.getByTitle('Step back 5 seconds');
    fireEvent.click(minus5Btn);
    expect(screen.getByText('-15s DELAY')).toBeInTheDocument();

    // Click +1s button
    const plus1Btn = screen.getByTitle('Step forward 1 second');
    fireEvent.click(plus1Btn);
    expect(screen.getByText('-16s DELAY')).toBeInTheDocument();
  });

  it('resets broadcast delay to LIVE (0s) when Reset Live is clicked', async () => {
    render(<BroadcastSyncEngine />);

    const resetBtn = screen.getByRole('button', { name: /Reset Live/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText('LIVE EDGE')).toBeInTheDocument();
    expect(screen.getByText('0s')).toBeInTheDocument();
  });

  it('persists delay into localStorage', () => {
    render(<BroadcastSyncEngine />);

    const minus5Btn = screen.getByTitle('Step back 5 seconds');
    fireEvent.click(minus5Btn);

    expect(localStorage.getItem('pitwall_broadcast_delay_sec')).toBe('15');
  });

  it('renders driver timing entries after skeleton loads', async () => {
    render(<BroadcastSyncEngine />);

    await waitFor(
      () => {
        expect(screen.getByText('LEC')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    expect(screen.getAllByText('Ferrari').length).toBeGreaterThan(0);
    expect(screen.getByText('PIA')).toBeInTheDocument();
  });

  it('triggers onSelectDriverForGhost when duel button is clicked', async () => {
    const onSelectGhost = vi.fn();
    render(<BroadcastSyncEngine onSelectDriverForGhost={onSelectGhost} />);

    await waitFor(
      () => {
        expect(screen.getByText('LEC')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    const ghostButtons = screen.getAllByTitle(/into Ghost Battle/i);
    expect(ghostButtons.length).toBeGreaterThan(0);
    fireEvent.click(ghostButtons[0]);

    expect(onSelectGhost).toHaveBeenCalled();
  });
});
