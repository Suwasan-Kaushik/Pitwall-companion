import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProTeaserModal } from './ProTeaserModal';

describe('Functional Test (FT): ProTeaserModal', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders modal content when open', () => {
    const onClose = vi.fn();
    render(<ProTeaserModal isOpen={true} onClose={onClose} />);

    expect(screen.getByText('PitWall PRO')).toBeInTheDocument();
    expect(screen.getByText('AI Strategy Predictor')).toBeInTheDocument();
    expect(screen.getByText('Live Radio Sentiment')).toBeInTheDocument();
    expect(screen.getByText('Multi-Car Ghost Overlays')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    const onClose = vi.fn();
    const { container } = render(<ProTeaserModal isOpen={false} onClose={onClose} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('calls onClose when close icon is clicked', () => {
    const onClose = vi.fn();
    render(<ProTeaserModal isOpen={true} onClose={onClose} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });

  it('submits email and displays VIP confirmation state', () => {
    const onClose = vi.fn();
    render(<ProTeaserModal isOpen={true} onClose={onClose} />);

    const input = screen.getByPlaceholderText(/Enter email for VIP early access/i);
    fireEvent.change(input, { target: { value: 'racefan@pitwall.app' } });

    const submitBtn = screen.getByRole('button', { name: /Notify Me at Launch/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText("You're on the VIP Launch List!")).toBeInTheDocument();
    expect(localStorage.getItem('pitwall_pro_notify_registered')).toBe('true');
    expect(localStorage.getItem('pitwall_pro_notify_email')).toBe('racefan@pitwall.app');
  });
});
