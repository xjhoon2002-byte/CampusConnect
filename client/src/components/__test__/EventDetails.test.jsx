import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import EventDetails from '../EventDetails';
import api from '../../api';
import { makeEvent, renderWithProviders } from './utils';

vi.mock('../../api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() },
}));

const detailsScreen = (
  <Routes>
    <Route path="/events/:id" element={<EventDetails />} />
    <Route path="/my-events" element={<h1>My events page</h1>} />
  </Routes>
);

describe('Event details', () => {
  beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
  });

  it('registers a student and goes to My Events', async () => {
    const user = userEvent.setup();
    const event = makeEvent();
    api.get.mockResolvedValue({ data: { event: { ...event, myRegistration: null } } });
    api.post.mockResolvedValue({
      data: {
        confirmed: true,
        registration: { id: 'reg-1', status: 'confirmed', attendees: 1, mode: 'in-person' },
        event,
      },
    });

    renderWithProviders(detailsScreen, { route: '/events/event-1' });

    expect(await screen.findByText('Intro to UI/UX Design with Figma')).toBeInTheDocument();
    expect(screen.getByText('18 of 40')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Register for this event' }));

    expect(await screen.findByText('My events page')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/registrations', {
      eventId: 'event-1',
      mode: 'in-person',
      friends: 0,
    });
  });
});
