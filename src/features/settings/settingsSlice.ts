import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { loadSecureItem, saveSecureItem, STORAGE_KEYS } from '../../storage/storage';
import { ThemeMode } from '../../types/models';

interface SettingsState {
  themeMode: ThemeMode;
  travelerName: string;
  hydrated: boolean;
}

const initialState: SettingsState = {
  themeMode: 'light',
  travelerName: 'Explorer',
  hydrated: false,
};

export const hydrateSettings = createAsyncThunk('settings/hydrate', async () => {
  const [savedTheme, savedName] = await Promise.all([
    loadSecureItem(STORAGE_KEYS.THEME_MODE),
    loadSecureItem(STORAGE_KEYS.TRAVELER_ALIAS),
  ]);
  return {
    themeMode: savedTheme === 'dark' ? 'dark' : 'light',
    travelerName: savedName || 'Explorer',
  } as { themeMode: ThemeMode; travelerName: string };
});

export const persistThemeMode = createAsyncThunk(
  'settings/persistTheme',
  async (mode: ThemeMode) => {
    await saveSecureItem(STORAGE_KEYS.THEME_MODE, mode);
    return mode;
  }
);

export const persistTravelerName = createAsyncThunk(
  'settings/persistName',
  async (name: string) => {
    const trimmed = name.trim() || 'Explorer';
    await saveSecureItem(STORAGE_KEYS.TRAVELER_ALIAS, trimmed);
    return trimmed;
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeModeLocal(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSettings.fulfilled, (state, action) => {
        state.themeMode = action.payload.themeMode;
        state.travelerName = action.payload.travelerName;
        state.hydrated = true;
      })
      .addCase(persistThemeMode.fulfilled, (state, action) => {
        state.themeMode = action.payload;
      })
      .addCase(persistTravelerName.fulfilled, (state, action) => {
        state.travelerName = action.payload;
      });
  },
});

export const { setThemeModeLocal } = settingsSlice.actions;
export default settingsSlice.reducer;