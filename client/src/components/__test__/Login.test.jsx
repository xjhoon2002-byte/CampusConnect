import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import Login from '../Login';
import api from '../../api';
import { adminUser, makeStore, renderWithProviders } from './utils';

vi.mock('../../api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

const loginScreen = (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/admin/events" element={<h1>Admin dashboard</h1>} />
    <Route path="/events" element={<h1>Student events</h1>} />
  </Routes>
);

describe('Login', () => {
  beforeEach(() => {
    api.post.mockReset();
  });

  it('signs an admin in and redirects to the manage events page', async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValue({ data: { user: adminUser, token: 'test-token' } });

    const store = makeStore({
      user: { user: null, isLoading: false, isError: false, message: '' },
    });
    renderWithProviders(loginScreen, { route: '/login', store });

    await user.click(screen.getByRole('radio', { name: /admin/i }));
    await user.type(screen.getByLabelText('Campus email'), 'admin@utas.edu.om');
    await user.type(screen.getByLabelText('Password'), 'Admin@12345');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Admin dashboard')).toBeInTheDocument();
    expect(localStorage.getItem('campusConnectToken')).toBe('test-token');
  });
});
