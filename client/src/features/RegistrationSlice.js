import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

const errorMessage = (error) =>
  error.response?.data?.message ||
  'Cannot reach the server. Check that the backend is running, then try again.';

export const fetchMyRegistrations = createAsyncThunk(
  'registration/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/registrations/mine');
      return data;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const registerForEvent = createAsyncThunk(
  'registration/register',
  async ({ eventId, mode, friends }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/registrations', { eventId, mode, friends });
      return data;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const cancelRegistration = createAsyncThunk(
  'registration/cancel',
  async (id, { rejectWithValue }) => {
    try {
      await api.patch(`/registrations/${id}/cancel`);
      return id;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

const registrationSlice = createSlice({
  name: 'registration',
  initialState: {
    registrations: [],
    stats: { upcomingCount: 0, attendedCount: 0, hours: 0 },
    isLoading: false,
    isError: false,
    message: '',
    registering: false,
    registerError: '',
    cancellingId: null,
    cancelError: '',
  },
  reducers: {
    resetRegistrationStatus: (state) => {
      state.isError = false;
      state.message = '';
      state.registerError = '';
      state.cancelError = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyRegistrations.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      .addCase(fetchMyRegistrations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.registrations = action.payload.registrations;
        state.stats = action.payload.stats;
      })
      .addCase(fetchMyRegistrations.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(registerForEvent.pending, (state) => {
        state.registering = true;
        state.registerError = '';
      })
      .addCase(registerForEvent.fulfilled, (state) => {
        state.registering = false;
      })
      .addCase(registerForEvent.rejected, (state, action) => {
        state.registering = false;
        state.registerError = action.payload;
      })
      .addCase(cancelRegistration.pending, (state, action) => {
        state.cancellingId = action.meta.arg;
        state.cancelError = '';
      })
      .addCase(cancelRegistration.fulfilled, (state, action) => {
        state.cancellingId = null;
        state.registrations = state.registrations.filter(
          (registration) => registration.id !== action.payload
        );
        state.stats.upcomingCount = state.registrations.length;
      })
      .addCase(cancelRegistration.rejected, (state, action) => {
        state.cancellingId = null;
        state.cancelError = action.payload;
      });
  },
});

export const { resetRegistrationStatus } = registrationSlice.actions;
export default registrationSlice.reducer;
