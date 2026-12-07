import { fireEvent, render, screen } from '@testing-library/react';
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
});
