import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmailVerification } from './EmailVerification';

describe('email verification', () => {
  it('shows the destination and submits the entered six-digit code', () => {
    const onSubmit = vi.fn();
    render(<EmailVerification email="person@example.test" busy={false} onSubmit={onSubmit} onResend={() => undefined} />);
    expect(screen.getByText(/person@example.test/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '123456' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Verify email' }).closest('form')!);
    expect(onSubmit).toHaveBeenCalledWith('123456');
  });

  it('shows six themed slots, accepts a pasted code, and only enables verification when complete', () => {
    render(<EmailVerification email="person@example.test" busy={false} onSubmit={() => undefined} onResend={() => undefined} />);
    expect(screen.getAllByTestId('otp-slot')).toHaveLength(6);
    const verify = screen.getByRole('button', { name: 'Verify email' });
    expect(verify).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '012 345' } });
    expect(screen.getByLabelText('Verification code')).toHaveValue('012345');
    expect(verify).toBeEnabled();
  });

  it('highlights only the active circle while entering a code', () => {
    render(<EmailVerification email="person@example.test" busy={false} onSubmit={() => undefined} onResend={() => undefined} />);
    const input = screen.getByLabelText('Verification code');
    const slots = screen.getAllByTestId('otp-slot');
    fireEvent.focus(input);
    expect(slots[0]).toHaveClass('ring-accent');
    expect(slots[1]).not.toHaveClass('ring-accent');
    fireEvent.change(input, { target: { value: '1' } });
    expect(slots[0]).not.toHaveClass('ring-accent');
    expect(slots[1]).toHaveClass('ring-accent');
    fireEvent.blur(input);
    expect(slots[1]).not.toHaveClass('ring-accent');
  });

  it('allows resending after the cooldown and restarts it after a successful resend', async () => {
    vi.useFakeTimers();
    try {
      const resend = vi.fn().mockResolvedValue(true);
      render(<EmailVerification email="person@example.test" busy={false} onSubmit={() => undefined} onResend={resend} />);
      expect(screen.getByRole('button', { name: /resend code/i })).toBeDisabled();
      act(() => { vi.advanceTimersByTime(60_000); });
      const button = screen.getByRole('button', { name: /resend code/i });
      expect(button).toBeEnabled();
      await act(async () => { fireEvent.click(button); });
      expect(resend).toHaveBeenCalledOnce();
      expect(button).toBeDisabled();
    } finally { vi.useRealTimers(); }
  });
});
