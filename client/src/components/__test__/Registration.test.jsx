import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Registration from '../Registration';
import { makeStore, renderWithProviders } from './utils';

vi.mock('../../api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

describe('Student registration', () => {
  it('validates the student email, ID and password before submitting', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Registration />, {
      route: '/register',
      store: makeStore({
        user: { user: null, isLoading: false, isError: false, message: '' },
      }),
    });

    await user.type(screen.getByLabelText('Full name'), 'Asma Al Balushi');
    await user.type(screen.getByLabelText('Student ID'), '123');
    await user.type(screen.getByLabelText('Student email'), 'asma@yahoo.com');
    await user.type(screen.getByLabelText('Password'), 'password');
    await user.click(
      screen.getByRole('button', { name: 'Create student account' })
    );

    expect(
      await screen.findByText('Use your UTAS (@utas.edu.om) or Gmail (@gmail.com) email')
    ).toBeInTheDocument();
    expect(screen.getByText('Student ID must be 6 to 10 letters or numbers')).toBeInTheDocument();
    expect(
      screen.getByText('Password must include at least one number')
    ).toBeInTheDocument();
  });
});
