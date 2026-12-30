import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProofCardModal } from './ProofCardModal';
import { Share } from '@capacitor/share';

describe('Functional Test (FT): ProofCardModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders modal when isOpen is true', () => {
    const onClose = vi.fn();
    render(
      <ProofCardModal
        isOpen={true}
        onClose={onClose}
        driverACode="HAM"
        driverBCode="VER"
        sessionTitle="2024 Monaco Grand Prix"
      />
    );

    expect(screen.getByText('1080x1920 Story Card')).toBeInTheDocument();
    expect(screen.getByText('Instagram, Reddit & Photos Ready')).toBeInTheDocument();
    expect(screen.getByText('Sector 2 Apex Telemetry Battle')).toBeInTheDocument();
  });

  it('does not render when isOpen is false', () => {
    const onClose = vi.fn();
    const { container } = render(
      <ProofCardModal
        isOpen={false}
        onClose={onClose}
        driverACode="HAM"
        driverBCode="VER"
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(
      <ProofCardModal
        isOpen={true}
        onClose={onClose}
        driverACode="HAM"
        driverBCode="VER"
      />
    );

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('updates selected highlight when highlight pill is tapped', () => {
    const onClose = vi.fn();
    render(
      <ProofCardModal
        isOpen={true}
        onClose={onClose}
        driverACode="HAM"
        driverBCode="VER"
      />
    );

    const tunnelPill = screen.getByText('Tunnel Exit Braking Duel');
    fireEvent.click(tunnelPill);

    expect(tunnelPill.className).toContain('text-racing-cyan');
  });

  it('triggers native export with @capacitor/share on Share action', async () => {
    const onClose = vi.fn();
    render(
      <ProofCardModal
        isOpen={true}
        onClose={onClose}
        driverACode="HAM"
        driverBCode="VER"
      />
    );

    // Mock toBlob
    HTMLCanvasElement.prototype.toBlob = vi.fn().mockImplementation((cb) => {
      cb(new Blob(['mock-png-data'], { type: 'image/png' }));
    });

    const shareBtn = screen.getByRole('button', { name: /Export Proof Card/i });
    fireEvent.click(shareBtn);

    await waitFor(() => {
      expect(Share.share).toHaveBeenCalled();
    });
  });
});
