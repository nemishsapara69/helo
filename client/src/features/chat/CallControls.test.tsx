import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CallControls } from './CallControls';

function renderControls(overrides: Partial<React.ComponentProps<typeof CallControls>> = {}) {
  const props: React.ComponentProps<typeof CallControls> = {
    micEnabled: false,
    hasMic: false,
    isRequestingMedia: false,
    canRetryMic: true,
    camEnabled: false,
    hasCamera: false,
    canRetryCamera: true,
    mediaNotice: null,
    icebreakerLoading: false,
    mode: 'just_chat',
    isInActiveSession: false,
    friendSent: false,
    friendReceived: false,
    chatState: 'idle',
    canReport: false,
    onToggleMic: vi.fn(),
    onToggleCam: vi.fn(),
    onRequestIcebreaker: vi.fn(),
    onFriendAction: vi.fn(),
    onNext: vi.fn(),
    onReport: vi.fn(),
    onBlock: vi.fn(),
    onEnd: vi.fn(),
    ...overrides,
  };
  return { ...render(<CallControls {...props} />), props };
}

describe('CallControls', () => {
  it('disables session-only actions before a match and explains why', () => {
    renderControls();

    expect(screen.getByRole('button', { name: 'Icebreaker' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Icebreaker' })).toHaveAttribute(
      'title',
      'Start a chat to use Icebreaker'
    );
    expect(screen.getByRole('button', { name: 'Report' })).toHaveAttribute(
      'title',
      'Report is available after you are matched'
    );
    expect(screen.getByRole('button', { name: 'Block' })).toHaveAttribute(
      'title',
      'Block is available after you are matched'
    );
    expect(screen.getByRole('button', { name: 'End call' })).toHaveAttribute(
      'title',
      'There is no active chat to end'
    );
  });

  it('routes every active-session control to its callback', () => {
    const { props } = renderControls({
      micEnabled: true,
      hasMic: true,
      camEnabled: true,
      hasCamera: true,
      isInActiveSession: true,
      chatState: 'connected',
      canReport: true,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Mute microphone' }));
    fireEvent.click(screen.getByRole('button', { name: 'Turn camera off' }));
    fireEvent.click(screen.getByRole('button', { name: 'Icebreaker' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Report' }));
    fireEvent.click(screen.getByRole('button', { name: 'Block' }));
    fireEvent.click(screen.getByRole('button', { name: 'End call' }));

    expect(props.onToggleMic).toHaveBeenCalledOnce();
    expect(props.onToggleCam).toHaveBeenCalledOnce();
    expect(props.onRequestIcebreaker).toHaveBeenCalledOnce();
    expect(props.onNext).toHaveBeenCalledOnce();
    expect(props.onReport).toHaveBeenCalledOnce();
    expect(props.onBlock).toHaveBeenCalledOnce();
    expect(props.onEnd).toHaveBeenCalledOnce();
  });

  it('shows a retry state when the camera is unavailable', () => {
    renderControls({
      mediaNotice: 'Camera unavailable. Your microphone and text chat are still available.',
    });

    const camera = screen.getByRole('button', { name: 'Retry camera' });
    expect(camera).toHaveTextContent('Camera unavailable');
    expect(camera).toHaveAttribute(
      'title',
      'Camera unavailable. Check browser permission and your camera device.'
    );
  });
});
