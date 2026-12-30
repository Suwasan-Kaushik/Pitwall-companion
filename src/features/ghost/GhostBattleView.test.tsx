import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GhostBattleView } from './GhostBattleView';

describe('Functional Test (FT): GhostBattleView', () => {
  it('renders ghost telemetry duel title and controls', () => {
    render(<GhostBattleView initialDriverA="HAM" initialDriverB="VER" />);

    expect(screen.getByText('Ghost Telemetry Duel')).toBeInTheDocument();
    expect(screen.getByText('Driver A (Solid)')).toBeInTheDocument();
    expect(screen.getByText('Driver B (Dashed)')).toBeInTheDocument();
  });

  it('swaps drivers when swap button is clicked', () => {
    render(<GhostBattleView initialDriverA="HAM" initialDriverB="VER" />);

    const swapBtn = screen.getByTitle('Swap Driver A and B');
    fireEvent.click(swapBtn);

    const selects = screen.getAllByRole('combobox');
    expect((selects[0] as HTMLSelectElement).value).toBe('VER');
    expect((selects[1] as HTMLSelectElement).value).toBe('HAM');
  });

  it('triggers onOpenProofCard callback with current duel drivers', () => {
    const onOpenProofCard = vi.fn();
    render(
      <GhostBattleView
        initialDriverA="HAM"
        initialDriverB="VER"
        onOpenProofCard={onOpenProofCard}
      />
    );

    const storyCardBtn = screen.getByRole('button', { name: /Story Card/i });
    fireEvent.click(storyCardBtn);

    expect(onOpenProofCard).toHaveBeenCalledWith('HAM', 'VER');
  });

  it('loads telemetry and displays delta analysis metrics', async () => {
    render(<GhostBattleView initialDriverA="HAM" initialDriverB="VER" />);

    await waitFor(() => {
      expect(screen.getByText(/Apex Telemetry Delta/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Track Distance Scrubber/i)).toBeInTheDocument();
    expect(screen.getByText(/Speed Delta at Cursor:/i)).toBeInTheDocument();
  });
});
