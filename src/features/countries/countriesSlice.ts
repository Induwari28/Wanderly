import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { loadJson, saveJson, STORAGE_KEYS } from '../../storage/storage';
import { Country } from '../../types/models';

interface CountriesState {
  items: Country[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  searchQuery: string;
  selectedRegion: string;
  isOfflineCache: boolean;
}

const initialState: CountriesState = {
  items: [],
  status: 'idle',
  error: null,
  searchQuery: '',
  selectedRegion: 'All',
  isOfflineCache: false,
};

const API_URL =
  'https://restcountries.com/v3.1/all?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages,borders,timezones,latlng';

export const fetchCountries = createAsyncThunk(
  'countries/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`REST Countries API returned ${response.status}`);
      }
      const data: Country[] = await response.json();
      const sorted = [...data].sort((a, b) =>
        a.name.common.localeCompare(b.name.common)
      );
      await saveJson(STORAGE_KEYS.CACHED_COUNTRIES, sorted);
      return { countries: sorted, fromCache: false };
    } catch (err) {
      const cached = await loadJson<Country[]>(STORAGE_KEYS.CACHED_COUNTRIES);
      if (cached && cached.length > 0) {
        return { countries: cached, fromCache: true };
      }
      return rejectWithValue(
        err instanceof Error ? err.message : 'Unable to load countries.'
      );
    }
  }
);

const countriesSlice = createSlice({
  name: 'countries',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSelectedRegion(state, action: PayloadAction<string>) {
      state.selectedRegion = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCountries.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.countries;
        state.isOfflineCache = action.payload.fromCache;
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Failed to fetch countries.';
      });
  },
});

export const { setSearchQuery, setSelectedRegion } = countriesSlice.actions;
export default countriesSlice.reducer;