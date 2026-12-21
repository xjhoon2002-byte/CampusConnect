import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import userReducer from '../../features/UserSlice';
import eventReducer from '../../features/EventSlice';
import adminEventReducer from '../../features/AdminEventSlice';
import registrationReducer from '../../features/RegistrationSlice';
import clubReducer from '../../features/ClubSlice';

export const studentUser = {
  _id: 'student-1',
  uname: 'Asma Al Balushi',
  email: 'asma.demo2@utas.edu.om',
  role: 'student',
};

export const adminUser = {
  _id: 'admin-1',
  uname: 'Campus Admin',
  email: 'admin@utas.edu.om',
  role: 'admin',
};

export const makeEvent = (overrides = {}) => ({
  id: 'event-1',
  title: 'Intro to UI/UX Design with Figma',
  description: 'A hands-on beginner workshop about interface design.',
  category: 'Workshop',
  hostClub: 'Design Club',
  hostClubId: 'club-1',
  venue: 'Lab 204, Block C',
  location: { lat: 23.5884, lng: 58.3835 },
  date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  durationHours: 2,
  price: 0,
  isFree: true,
  requireStudentId: true,
  capacity: 40,
  seatsTaken: 22,
  seatsLeft: 18,
  isFull: false,
  format: 'In person',
  status: 'published',
  ...overrides,
});

export const makeStore = (preloadedState = {}) =>
  configureStore({
    reducer: {
      user: userReducer,
      event: eventReducer,
      adminEvent: adminEventReducer,
      registration: registrationReducer,
      club: clubReducer,
    },
    preloadedState: {
      user: { user: studentUser, isLoading: false, isError: false, message: '' },
      ...preloadedState,
    },
  });

export const renderWithProviders = (ui, { route = '/', store = makeStore() } = {}) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>
  );
