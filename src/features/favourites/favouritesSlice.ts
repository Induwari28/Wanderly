import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loadJson, saveJson, STORAGE_KEYS } from '../../storage/storage';

interface FavouritesState {
  codes: string[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  codes: [],
  hydrated: false,
};

export const hydrateFavourites = createAsyncThunk(
  'favourites/hydrate',
  async () => {
    const saved = await loadJson<string[]>(STORAGE_KEYS.FAVOURITES);
    return Array.isArray(saved) ? saved : [];
  }
);

export const toggleFavouriteCountry = createAsyncThunk(
  'favourites/toggle',
  async (countryCode: string, { getState }) => {
    const state = getState() as { favourites: FavouritesState };
    const exists = state.favourites.codes.includes(countryCode);
    const next = exists
      ? state.favourites.codes.filter((c) => c !== countryCode)
      : [countryCode, ...state.favourites.codes];
    await saveJson(STORAGE_KEYS.FAVOURITES, next);
    return next;
  }
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.codes = action.payload;
        state.hydrated = true;
      })
      .addCase(toggleFavouriteCountry.fulfilled, (state, action) => {
        state.codes = action.payload;
      });
  },
});

export default favouritesSlice.reducer;