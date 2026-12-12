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

const FIELDS =
  'cca3,name,capital,region,subregion,population,area,flags,currencies,languages';
const PRIMARY_API_URL = `https://restcountries.com/v3.1/all?fields=${FIELDS}`;

const FALLBACK_API_URLS = [
  `https://restcountries.com/v3.1/region/asia?fields=${FIELDS}`,
  `https://restcountries.com/v3.1/region/europe?fields=${FIELDS}`,
  `https://restcountries.com/v3.1/region/americas?fields=${FIELDS}`,
  `https://restcountries.com/v3.1/region/africa?fields=${FIELDS}`,
  `https://restcountries.com/v3.1/region/oceania?fields=${FIELDS}`,
];

const FALLBACK_SEED_COUNTRIES: Country[] = [
  {
    cca3: 'LKA',
    name: { common: 'Sri Lanka', official: 'Democratic Socialist Republic of Sri Lanka' },
    capital: ['Sri Jayawardenepura Kotte'],
    region: 'Asia',
    subregion: 'Southern Asia',
    population: 21919000,
    area: 65610,
    flags: { png: 'https://flagcdn.com/w320/lk.png' },
    currencies: { LKR: { name: 'Sri Lankan rupee', symbol: 'Rs' } },
    languages: { sin: 'Sinhala', tam: 'Tamil' },
    borders: ['IND'],
    timezones: ['UTC+05:30'],
  },
  {
    cca3: 'JPN',
    name: { common: 'Japan', official: 'Japan' },
    capital: ['Tokyo'],
    region: 'Asia',
    subregion: 'Eastern Asia',
    population: 125836021,
    area: 377930,
    flags: { png: 'https://flagcdn.com/w320/jp.png' },
    currencies: { JPY: { name: 'Japanese yen', symbol: '¥' } },
    languages: { jpn: 'Japanese' },
    timezones: ['UTC+09:00'],
  },
  {
    cca3: 'CHE',
    name: { common: 'Switzerland', official: 'Swiss Confederation' },
    capital: ['Bern'],
    region: 'Europe',
    subregion: 'Western Europe',
    population: 8654622,
    area: 41284,
    flags: { png: 'https://flagcdn.com/w320/ch.png' },
    currencies: { CHF: { name: 'Swiss franc', symbol: 'Fr.' } },
    languages: { fra: 'French', gsw: 'Swiss German', ita: 'Italian' },
    borders: ['AUT', 'FRA', 'ITA', 'LIE', 'DEU'],
    timezones: ['UTC+01:00'],
  },
];

export const fetchCountries = createAsyncThunk(
  'countries/fetchAll',
  async () => {
    try {
      let data: Country[] = [];
      const response = await fetch(PRIMARY_API_URL);

      if (response.ok) {
        data = await response.json();
      } else {
        const regionalResults = await Promise.all(
          FALLBACK_API_URLS.map((url) =>
            fetch(url).then((res) => (res.ok ? res.json() : []))
          )
        );
        data = regionalResults.flat();
      }

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Empty response from REST Countries API');
      }

      const sorted = [...data].sort((a, b) =>
        a.name.common.localeCompare(b.name.common)
      );
      await saveJson(STORAGE_KEYS.CACHED_COUNTRIES, sorted);
      return { countries: sorted, fromCache: false };
    } catch {
      const cached = await loadJson<Country[]>(STORAGE_KEYS.CACHED_COUNTRIES);
      if (cached && cached.length > 0) {
        return { countries: cached, fromCache: true };
      }
      return { countries: FALLBACK_SEED_COUNTRIES, fromCache: true };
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