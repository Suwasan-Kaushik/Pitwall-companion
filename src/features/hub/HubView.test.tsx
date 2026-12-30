import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HubView } from './HubView';

describe('Functional Test (FT): HubView', () => {
  it('renders featured Grand Prix and session selector', () => {
    const onSelectReplay = vi.fn();
    render(<HubView onSelectSessionReplay={onSelectReplay} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Monaco Grand Prix' })).toBeInTheDocument();
    expect(screen.getAllByText(/Circuit de Monaco/i).length).toBeGreaterThan(0);
    expect(screen.getByText('Replay Telemetry Ready')).toBeInTheDocument();
    expect(screen.getByText('Select Session Replay')).toBeInTheDocument();
  });

  it('allows selecting different session types (e.g. Qualifying)', () => {
    const onSelectReplay = vi.fn();
    render(<HubView onSelectSessionReplay={onSelectReplay} />);

    const qualiBtn = screen.getByRole('button', { name: /Qualifying/i });
    fireEvent.click(qualiBtn);

    expect(screen.getByText('Launch Qualifying PitWall Feed')).toBeInTheDocument();
  });

  it('triggers onSelectSessionReplay when Launch button is clicked', () => {
    const onSelectReplay = vi.fn();
    render(<HubView onSelectSessionReplay={onSelectReplay} />);

    const launchBtn = screen.getByRole('button', { name: /Launch Race PitWall Feed/i });
    fireEvent.click(launchBtn);

    expect(onSelectReplay).toHaveBeenCalledTimes(1);
    expect(onSelectReplay).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Monaco Grand Prix' }),
      'Race'
    );
  });

  it('switches featured Grand Prix when selecting another race from calendar', () => {
    const onSelectReplay = vi.fn();
    render(<HubView onSelectSessionReplay={onSelectReplay} />);

    const spaItem = screen.getByText('Belgian Grand Prix');
    fireEvent.click(spaItem);

    expect(screen.getByRole('heading', { level: 2, name: 'Belgian Grand Prix' })).toBeInTheDocument();
  });
});
