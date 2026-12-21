import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

const errorMessage = (error) =>
  error.response?.data?.message ||
  'Cannot reach the server. Check that the backend is running, then try again.';

export const fetchClubs = createAsyncThunk('club/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/clubs');
    return data.clubs;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

const clubSlice = createSlice({
  name: 'club',
  initialState: { clubs: [], isLoading: false, isError: false, message: '' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchClubs.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(fetchClubs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.clubs = action.payload;
      })
      .addCase(fetchClubs.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export default clubSlice.reducer;
