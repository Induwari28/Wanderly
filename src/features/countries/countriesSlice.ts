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

// REST Countries v3.1 /all supports up to 10 comma-separated fields
const PRIMARY_API_URL =
  'https://restcountries.com/v3.1/all?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages';

const FALLBACK_API_URLS = [
  'https://restcountries.com/v3.1/region/asia?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages',
  'https://restcountries.com/v3.1/region/europe?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages',
  'https://restcountries.com/v3.1/region/americas?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages',
  'https://restcountries.com/v3.1/region/africa?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages',
  'https://restcountries.com/v3.1/region/oceania?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages',
];

export const fetchCountries = createAsyncThunk(
  'countries/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      let data: Country[] = [];
      const response = await fetch(PRIMARY_API_URL);

      if (response.ok) {
        data = await response.json();
      } else {
        const regionalResponses = await Promise.all(
          FALLBACK_API_URLS.map((url) => fetch(url).then((r) => (r.ok ? r.json() : [])))
        );
        data = regionalResponses.flat();
      }

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Empty response from REST Countries API');
      }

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