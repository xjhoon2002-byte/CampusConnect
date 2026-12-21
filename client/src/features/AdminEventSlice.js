import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

const errorMessage = (error) =>
  error.response?.data?.message ||
  'Cannot reach the server. Check that the backend is running, then try again.';

export const fetchAdminEvents = createAsyncThunk(
  'adminEvent/fetchAll',
  async (search, { rejectWithValue }) => {
    try {
      const params = {};
      if (search?.trim()) params.search = search.trim();
      const { data } = await api.get('/admin/events', { params });
      return data.events;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const fetchAdminEvent = createAsyncThunk(
  'adminEvent/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/admin/events/${id}`);
      return data.event;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const createEvent = createAsyncThunk(
  'adminEvent/create',
  async (values, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/admin/events', values);
      return data.event;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const updateEvent = createAsyncThunk(
  'adminEvent/update',
  async ({ id, values }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/admin/events/${id}`, values);
      return data.event;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const cancelEvent = createAsyncThunk(
  'adminEvent/cancel',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/admin/events/${id}/cancel`);
      return data.event;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

const replaceInList = (list, event) =>
  list.map((item) => (item.id === event.id ? event : item));

const adminEventSlice = createSlice({
  name: 'adminEvent',
  initialState: {
    events: [],
    isLoading: false,
    isError: false,
    message: '',
    currentEvent: null,
    currentLoading: false,
    currentError: '',
    saving: false,
    saveError: '',
    lastSaved: '',
    cancellingId: null,
  },
  reducers: {
    resetAdminEventStatus: (state) => {
      state.isError = false;
      state.message = '';
      state.saveError = '';
      state.lastSaved = '';
    },
    clearAdminEvent: (state) => {
      state.currentEvent = null;
      state.currentLoading = false;
      state.currentError = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminEvents.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      .addCase(fetchAdminEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(fetchAdminEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchAdminEvent.pending, (state) => {
        state.currentLoading = true;
        state.currentError = '';
      })
      .addCase(fetchAdminEvent.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.currentEvent = action.payload;
      })
      .addCase(fetchAdminEvent.rejected, (state, action) => {
        state.currentLoading = false;
        state.currentError = action.payload;
      })
      .addCase(createEvent.pending, (state) => {
        state.saving = true;
        state.saveError = '';
        state.lastSaved = '';
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.saving = false;
        state.lastSaved = 'Event published';
        state.events = [...state.events, action.payload];
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload;
      })
      .addCase(updateEvent.pending, (state) => {
        state.saving = true;
        state.saveError = '';
        state.lastSaved = '';
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.saving = false;
        state.lastSaved = 'Event updated';
        state.events = replaceInList(state.events, action.payload);
        state.currentEvent = action.payload;
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload;
      })
      .addCase(cancelEvent.pending, (state, action) => {
        state.isError = false;
        state.message = '';
        state.cancellingId = action.meta.arg;
      })
      .addCase(cancelEvent.fulfilled, (state, action) => {
        state.cancellingId = null;
        state.events = replaceInList(state.events, action.payload);
        state.message = 'Event cancelled';
      })
      .addCase(cancelEvent.rejected, (state, action) => {
        state.cancellingId = null;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { resetAdminEventStatus, clearAdminEvent } = adminEventSlice.actions;
export default adminEventSlice.reducer;
