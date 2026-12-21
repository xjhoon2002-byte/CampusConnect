import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Events from '../Events';
import api from '../../api';
import { makeEvent, renderWithProviders } from './utils';

vi.mock('../../api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

describe('Events page', () => {
  beforeEach(() => {
    api.get.mockReset();
  });

  it('shows the events returned by the API and sends the typed search term', async () => {
    const user = userEvent.setup();
    api.get.mockResolvedValue({
      data: {
        events: [
          makeEvent(),
          makeEvent({
            id: 'event-2',
            title: 'Inter-College Padel Tournament',
            category: 'Sports',
            venue: 'Sports Complex',
            price: 5,
            isFree: false,
          }),
        ],
      },
    });

    renderWithProviders(<Events />, { route: '/events' });

    expect(
      await screen.findByText('Intro to UI/UX Design with Figma')
    ).toBeInTheDocument();
    expect(screen.getByText('Inter-College Padel Tournament')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /hi asma/i })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search events'), 'padel');

    await waitFor(
      () =>
        expect(api.get).toHaveBeenCalledWith('/events', {
          params: { search: 'padel', available: 'true' },
        }),
      { timeout: 2000 }
    );
  });
});
