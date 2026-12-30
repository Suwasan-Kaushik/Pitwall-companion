import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProFeaturesDrawer } from './ProFeaturesDrawer';

describe('Functional Test: ProFeaturesDrawer', () => {
  const onCloseMock = vi.fn();
  const onProStatusChangeMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <ProFeaturesDrawer
        isOpen={false}
        onClose={onCloseMock}
        onProStatusChange={onProStatusChangeMock}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders PitWall PRO drawer with tabs when isOpen is true', () => {
    render(
      <ProFeaturesDrawer
        isOpen={true}
        onClose={onCloseMock}
        onProStatusChange={onProStatusChangeMock}
      />
    );

    expect(screen.getByText('PitWall PRO')).toBeInTheDocument();
    expect(screen.getByText('Formula 1 Race Engineering Suite')).toBeInTheDocument();
    expect(screen.getByText('Pit Radar')).toBeInTheDocument();
    expect(screen.getByText('Catch Calc')).toBeInTheDocument();
    expect(screen.getByText('Telemetry+')).toBeInTheDocument();
  });

  it('allows switching between Pit Radar, Catch Calc, and Telemetry+ tabs', () => {
    render(
      <ProFeaturesDrawer
        isOpen={true}
        onClose={onCloseMock}
        onProStatusChange={onProStatusChangeMock}
      />
    );

    // Default tab is Pit Radar
    expect(screen.getByText('Re-emergence Position')).toBeInTheDocument();

    // Switch to Catch Calc
    fireEvent.click(screen.getByRole('button', { name: /Catch Calc/i }));
    expect(screen.getByText(/Fuel-Corrected Pace Delta/i)).toBeInTheDocument();

    // Switch to Telemetry+
    fireEvent.click(screen.getByRole('button', { name: /Telemetry\+/i }));
    expect(screen.getByText(/DRS Zone Activation Overlay/i)).toBeInTheDocument();
  });

  it('toggles Dev Mode unlock state and notifies parent callback', () => {
    render(
      <ProFeaturesDrawer
        isOpen={true}
        onClose={onCloseMock}
        onProStatusChange={onProStatusChangeMock}
      />
    );

    // Initial state shows PREVIEW
    expect(screen.getByText('PREVIEW')).toBeInTheDocument();

    // Toggle dev mode unlock
    const unlockBtn = screen.getByRole('button', { name: /Preview Unlocked PRO State/i });
    fireEvent.click(unlockBtn);

    expect(screen.getByText('ACTIVE')).toBeInTheDocument();
    expect(onProStatusChangeMock).toHaveBeenCalledWith(true, expect.any(Object));
  });

  it('handles email waitlist submission gracefully', () => {
    render(
      <ProFeaturesDrawer
        isOpen={true}
        onClose={onCloseMock}
        onProStatusChange={onProStatusChangeMock}
      />
    );

    const emailInput = screen.getByPlaceholderText(/Enter your email/i);
    const submitBtn = screen.getByRole('button', { name: /Notify Me/i });

    fireEvent.change(emailInput, { target: { value: 'racer@pitwall.app' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/You're on the PRO VIP list/i)).toBeInTheDocument();
  });

  it('calls onClose when close button is tapped', () => {
    render(
      <ProFeaturesDrawer
        isOpen={true}
        onClose={onCloseMock}
        onProStatusChange={onProStatusChangeMock}
      />
    );

    const closeBtn = screen.getByRole('button', { name: /Close modal/i });
    fireEvent.click(closeBtn);

    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });
});
