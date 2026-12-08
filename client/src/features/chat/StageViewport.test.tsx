import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StageViewport } from './StageViewport';

describe('local camera preview', () => {
  it('shows a readable name below a compact avatar when the camera is off', () => {
    render(<StageViewport remoteVideoRef={createRef()} localVideoRef={createRef()} isInActiveSession={false} hasRemoteStream={false} negotiatedCallMode="video" partner={null} chatState="idle" mode="chat" callMode="video" camEnabled={false} localDisplayName="Om Choksi" localAvatar="/avatar.png" countryFilter="Any" speedTimer={null} sharedInterests={[]} icebreaker={null} onDismissIcebreaker={vi.fn()} onStart={vi.fn()} onCancelSearch={vi.fn()} />);
    expect(screen.getByText('Om Choksi')).toHaveClass('text-ink');
    expect(screen.getByText('Om Choksi')).toHaveAttribute('title', 'Om Choksi');
    expect(screen.getByRole('img', { name: 'Om Choksi' })).toHaveClass('h-12');
  });
});
