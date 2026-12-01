import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './Modal';

describe('Modal', () => {
  it('renders nothing while closed', () => {
    render(
      <Modal open={false} onClose={() => {}} label="Report">
        <p>Hidden</p>
      </Modal>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('exposes an accessible dialog when open', () => {
    render(
      <Modal open onClose={() => {}} label="Report partner">
        <p>Modal body</p>
      </Modal>
    );

    const dialog = screen.getByRole('dialog', { name: 'Report partner' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Modal body')).toBeInTheDocument();
  });

  it('closes when the overlay is clicked but not the panel', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} label="Report">
        <button type="button">Inside</button>
      </Modal>
    );

    fireEvent.mouseDown(screen.getByRole('button', { name: 'Inside' }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
