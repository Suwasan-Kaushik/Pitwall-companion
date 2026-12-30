import { describe, it, expect, vi, beforeEach } from 'vitest';
import { triggerHaptic } from './haptics';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

describe('Unit Test: Haptics Utility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('triggers light impact', async () => {
    await triggerHaptic('light');
    expect(Haptics.impact).toHaveBeenCalledWith({ style: ImpactStyle.Light });
  });

  it('triggers medium impact', async () => {
    await triggerHaptic('medium');
    expect(Haptics.impact).toHaveBeenCalledWith({ style: ImpactStyle.Medium });
  });

  it('triggers heavy impact', async () => {
    await triggerHaptic('heavy');
    expect(Haptics.impact).toHaveBeenCalledWith({ style: ImpactStyle.Heavy });
  });

  it('triggers selection feedback', async () => {
    await triggerHaptic('selection');
    expect(Haptics.selectionChanged).toHaveBeenCalled();
  });

  it('triggers success notification', async () => {
    await triggerHaptic('success');
    expect(Haptics.notification).toHaveBeenCalledWith({ type: NotificationType.Success });
  });

  it('triggers warning notification', async () => {
    await triggerHaptic('warning');
    expect(Haptics.notification).toHaveBeenCalledWith({ type: NotificationType.Warning });
  });

  it('falls back to navigator.vibrate if Capacitor haptics throw an error', async () => {
    vi.mocked(Haptics.impact).mockRejectedValueOnce(new Error('Capacitor not available'));
    const vibrateSpy = vi.fn();
    Object.defineProperty(navigator, 'vibrate', { value: vibrateSpy, writable: true, configurable: true });

    await triggerHaptic('heavy');
    expect(vibrateSpy).toHaveBeenCalledWith(30);
  });
});
