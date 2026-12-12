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
  'https://restcountries.com/v3.1/region/africa',
  'https://restcountries.com/v3.1/region/americas',
  'https://restcountries.com/v3.1/region/asia',
  'https://restcountries.com/v3.1/region/europe',
  'https://restcountries.com/v3.1/region/oceania',
];

const STARTER_COUNTRIES: Country[] = [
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
  {
    cca3: 'FRA',
    name: { common: 'France', official: 'French Republic' },
    capital: ['Paris'],
    region: 'Europe',
    subregion: 'Western Europe',
    population: 67391582,
    area: 551695,
    flags: { png: 'https://flagcdn.com/w320/fr.png' },
    currencies: { EUR: { name: 'Euro' } },
    languages: { fra: 'French' },
  },
  {
    cca3: 'KEN',
    name: { common: 'Kenya', official: 'Republic of Kenya' },
    capital: ['Nairobi'],
    region: 'Africa',
    subregion: 'Eastern Africa',
    population: 53771300,
    area: 580367,
    flags: { png: 'https://flagcdn.com/w320/ke.png' },
    currencies: { KES: { name: 'Kenyan shilling' } },
    languages: { eng: 'English', swa: 'Swahili' },
  },
  {
    cca3: 'EGY',
    name: { common: 'Egypt', official: 'Arab Republic of Egypt' },
    capital: ['Cairo'],
    region: 'Africa',
    subregion: 'Northern Africa',
    population: 102334403,
    area: 1002450,
    flags: { png: 'https://flagcdn.com/w320/eg.png' },
    currencies: { EGP: { name: 'Egyptian pound' } },
    languages: { ara: 'Arabic' },
  },
  {
    cca3: 'BRA',
    name: { common: 'Brazil', official: 'Federative Republic of Brazil' },
    capital: ['Brasilia'],
    region: 'Americas',
    subregion: 'South America',
    population: 212559409,
    area: 8515767,
    flags: { png: 'https://flagcdn.com/w320/br.png' },
    currencies: { BRL: { name: 'Brazilian real' } },
    languages: { por: 'Portuguese' },
  },
  {
    cca3: 'CAN',
    name: { common: 'Canada', official: 'Canada' },
    capital: ['Ottawa'],
    region: 'Americas',
    subregion: 'North America',
    population: 38005238,
    area: 9984670,
    flags: { png: 'https://flagcdn.com/w320/ca.png' },
    currencies: { CAD: { name: 'Canadian dollar' } },
    languages: { eng: 'English', fra: 'French' },
  },
  {
    cca3: 'AUS',
    name: { common: 'Australia', official: 'Commonwealth of Australia' },
    capital: ['Canberra'],
    region: 'Oceania',
    subregion: 'Australia and New Zealand',
    population: 25687041,
    area: 7692024,
    flags: { png: 'https://flagcdn.com/w320/au.png' },
    currencies: { AUD: { name: 'Australian dollar' } },
    languages: { eng: 'English' },
  },
  {
    cca3: 'NZL',
    name: { common: 'New Zealand', official: 'New Zealand' },
    capital: ['Wellington'],
    region: 'Oceania',
    subregion: 'Australia and New Zealand',
    population: 5084300,
    area: 268838,
    flags: { png: 'https://flagcdn.com/w320/nz.png' },
    currencies: { NZD: { name: 'New Zealand dollar' } },
    languages: { eng: 'English', mri: 'Maori' },
  },
];

const fetchCountryEndpoint = async (url: string): Promise<Country[]> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`REST Countries request failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('REST Countries API returned an invalid response.');
    }
    return data as Country[];
  } finally {
    clearTimeout(timeoutId);
  }
};

const fetchFromApi = async (): Promise<Country[]> => {
  try {
    const countries = await fetchCountryEndpoint(PRIMARY_API_URL);
    if (countries.length > 0) return countries;
  } catch {
    // Try the regional endpoints when the all-countries request fails.
  }

  const regionalResults = await Promise.allSettled(
    FALLBACK_API_URLS.map((url) => fetchCountryEndpoint(url))
  );
  return regionalResults.flatMap((result) =>
    result.status === 'fulfilled' ? result.value : []
  );
};

export const fetchCountries = createAsyncThunk(
  'countries/fetchAll',
  async () => {
    const data = await fetchFromApi();
    const uniqueCountries = new Map<string, Country>();
    for (const country of data) {
      if (country.cca3) uniqueCountries.set(country.cca3, country);
    }

    if (uniqueCountries.size > 0) {
      const sorted = [...uniqueCountries.values()].sort((a, b) =>
        a.name.common.localeCompare(b.name.common)
      );
      try {
        await saveJson(STORAGE_KEYS.CACHED_COUNTRIES, sorted);
      } catch (error) {
        console.warn('Unable to save the countries cache:', error);
      }
      return { countries: sorted, fromCache: false };
    }

    try {
      const cached = await loadJson<Country[]>(STORAGE_KEYS.CACHED_COUNTRIES);
      if (cached && cached.length > 10) {
        return { countries: cached, fromCache: true };
      }
    } catch (error) {
      console.warn('Unable to load the countries cache:', error);
    }

    return { countries: STARTER_COUNTRIES, fromCache: true };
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