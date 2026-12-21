import { configureStore } from '@reduxjs/toolkit';
import userReducer from './features/UserSlice';
import eventReducer from './features/EventSlice';
import adminEventReducer from './features/AdminEventSlice';
import registrationReducer from './features/RegistrationSlice';
import clubReducer from './features/ClubSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    event: eventReducer,
    adminEvent: adminEventReducer,
    registration: registrationReducer,
    club: clubReducer,
  },
});
