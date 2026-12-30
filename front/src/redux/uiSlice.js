import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  message: '',
  type: 'success',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showSuccess: (state, action) => {
      state.message = action.payload;
      state.type = 'success';
    },
    showError: (state, action) => {
      state.message = action.payload;
      state.type = 'error';
    },
    hideToast: (state) => {
      state.message = '';
    },
  },
});

export const { showSuccess, showError, hideToast } = uiSlice.actions;
export default uiSlice.reducer;
