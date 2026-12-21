import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

const errorMessage = (error) =>
  error.response?.data?.message ||
  'Cannot reach the server. Check that the backend is running, then try again.';

export const fetchEvents = createAsyncThunk('event/fetchEvents', async (filters, { rejectWithValue }) => {
  try {
    const params = {};

    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.category && filters.category !== 'All categories') params.category = filters.category;
    if (filters.date) params.date = filters.date;
    if (filters.available) params.available = 'true';

    const { data } = await api.get('/events', { params });
    return data.events;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const fetchEvent = createAsyncThunk('event/fetchEvent', async (eventId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/events/${eventId}`);
    return data.event;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

const eventSlice = createSlice({
  name: 'event',
  initialState: {
    events: [],
    isLoading: true,
    isError: false,
    message: '',
    currentRequestId: null,
    currentEvent: null,
    currentLoading: false,
    currentError: '',
  },
  reducers: {
    resetEventStatus: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = '';
      state.currentError = '';
    },
    clearCurrentEvent: (state) => {
      state.currentEvent = null;
      state.currentLoading = false;
      state.currentError = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state, action) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        // Ignore an old response if a newer search has already started.
        if (state.currentRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchEvent.pending, (state) => {
        state.currentLoading = true;
        state.currentError = '';
      })
      .addCase(fetchEvent.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.currentEvent = action.payload;
      })
      .addCase(fetchEvent.rejected, (state, action) => {
        state.currentLoading = false;
        state.currentError = action.payload;
      });
  },
});

export const { resetEventStatus, clearCurrentEvent } = eventSlice.actions;
export default eventSlice.reducer;
