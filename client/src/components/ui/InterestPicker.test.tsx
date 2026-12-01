import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { InterestPicker } from './InterestPicker';

const OPTIONS = ['Music', 'Travel', 'Chess'];

describe('InterestPicker', () => {
  it('renders every option as a button', () => {
    render(<InterestPicker options={OPTIONS} selected={[]} onToggle={() => {}} />);
    for (const option of OPTIONS) {
      expect(screen.getByRole('button', { name: option })).toBeInTheDocument();
    }
  });

  it('reports the clicked option', () => {
    const onToggle = vi.fn();
    render(<InterestPicker options={OPTIONS} selected={['Travel']} onToggle={onToggle} />);

    fireEvent.click(screen.getByRole('button', { name: 'Chess' }));

    expect(onToggle).toHaveBeenCalledWith('Chess');
  });

  it('marks selected options differently from unselected ones', () => {
    render(<InterestPicker options={OPTIONS} selected={['Music']} onToggle={() => {}} />);

    const selected = screen.getByRole('button', { name: 'Music' }).className;
    const unselected = screen.getByRole('button', { name: 'Travel' }).className;
    expect(selected).toContain('bg-blue-600');
    expect(unselected).not.toContain('bg-blue-600');
  });
});
