import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

const USER_KEY = 'campusConnectUser';
const TOKEN_KEY = 'campusConnectToken';

const loadSavedUser = () => {
  try {
    // A saved user without a token is a leftover from an older session.
    if (!localStorage.getItem(TOKEN_KEY)) return null;
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

const errorMessage = (error) =>
  error.response?.data?.message ||
  'Cannot reach the server. Check that the backend is running, then try again.';

export const register = createAsyncThunk('user/register', async (values, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', values);
    return data.user;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const login = createAsyncThunk('user/login', async (values, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', values);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.user;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState: { user: loadSavedUser(), isLoading: false, isError: false, message: '' },
  reducers: {
    resetStatus: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = '';
    },
    logout: (state) => {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_KEY);
      state.user = null;
      state.isLoading = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      // Registering does not log the student in: they go to the login page next.
      .addCase(register.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { resetStatus, logout } = userSlice.actions;
export default userSlice.reducer;
