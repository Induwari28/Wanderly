import { afterAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { configureStore } from '@reduxjs/toolkit';
import { loadJson, saveJson } from '../../../storage/storage';
import { Country } from '../../../types/models';
import countriesReducer, { fetchCountries } from '../countriesSlice';

jest.mock('../../../storage/storage', () => ({
  loadJson: jest.fn(),
  saveJson: jest.fn(),
  STORAGE_KEYS: { CACHED_COUNTRIES: 'wanderly_cached_countries_v1' },
}));

const originalFetch = globalThis.fetch;

const makeCountry = (
  cca3: string,
  name: string,
  region: string
): Country => ({
  cca3,
  name: { common: name, official: name },
  region,
  population: 1000,
  flags: { png: `https://flags.example/${cca3.toLowerCase()}.png` },
});

const makeResponse = (data: unknown): Response =>
  ({
    ok: true,
    status: 200,
    json: async () => data,
  }) as Response;

const createStore = () =>
  configureStore({ reducer: { countries: countriesReducer } });

const mockedFetch = () => globalThis.fetch as jest.MockedFunction<typeof fetch>;
const mockedLoadJson = loadJson as unknown as jest.MockedFunction<
  (key: string) => Promise<Country[] | null>
>;
const mockedSaveJson = saveJson as unknown as jest.MockedFunction<
  (key: string, value: Country[]) => Promise<void>
>;

describe('countriesSlice fetchCountries', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = jest.fn() as jest.MockedFunction<typeof fetch>;
    mockedLoadJson.mockResolvedValue(null);
    mockedSaveJson.mockResolvedValue(undefined);
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it('loads the primary all-countries endpoint and saves its response', async () => {
    const countries = [makeCountry('JPN', 'Japan', 'Asia')];
    mockedFetch().mockResolvedValueOnce(makeResponse(countries));

    const action = await createStore().dispatch(fetchCountries());

    expect(fetchCountries.fulfilled.match(action)).toBe(true);
    expect(mockedFetch()).toHaveBeenCalledWith(
      'https://restcountries.com/v3.1/all?fields=cca3,name,capital,region,subregion,population,area,flags,currencies,languages',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(mockedSaveJson).toHaveBeenCalled();
  });

  it('merges and deduplicates results from regional endpoints after the primary fails', async () => {
    const kenya = makeCountry('KEN', 'Kenya', 'Africa');
    const brazil = makeCountry('BRA', 'Brazil', 'Americas');
    mockedFetch().mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/all?')) throw new Error('Primary endpoint unavailable');
      if (url.endsWith('/region/africa')) return makeResponse([kenya]);
      if (url.endsWith('/region/americas')) return makeResponse([brazil, kenya]);
      return makeResponse([]);
    });

    const action = await createStore().dispatch(fetchCountries());

    expect(fetchCountries.fulfilled.match(action)).toBe(true);
    if (fetchCountries.fulfilled.match(action)) {
      expect(action.payload.countries.map((country) => country.cca3)).toEqual([
        'BRA',
        'KEN',
      ]);
      expect(action.payload.fromCache).toBe(false);
    }
    expect(mockedFetch()).toHaveBeenCalledTimes(6);
  });

  it('rejects tiny stale caches in favor of a seed with at least two countries per region', async () => {
    const staleCache = [
      makeCountry('LKA', 'Sri Lanka', 'Asia'),
      makeCountry('JPN', 'Japan', 'Asia'),
      makeCountry('CHE', 'Switzerland', 'Europe'),
    ];
    mockedLoadJson.mockResolvedValueOnce(staleCache);
    mockedFetch().mockRejectedValue(new Error('Network unavailable'));

    const action = await createStore().dispatch(fetchCountries());

    expect(fetchCountries.fulfilled.match(action)).toBe(true);
    if (fetchCountries.fulfilled.match(action)) {
      const countries = action.payload.countries;
      for (const region of ['Asia', 'Europe', 'Africa', 'Americas', 'Oceania']) {
        expect(countries.filter((country) => country.region === region).length).toBeGreaterThanOrEqual(2);
      }
      expect(action.payload.fromCache).toBe(true);
    }
  });

  it('uses a cached atlas only when it has more than ten countries', async () => {
    const cachedCountries = Array.from({ length: 11 }, (_, index) =>
      makeCountry(`C${String(index).padStart(2, '0')}`, `Country ${index}`, 'Europe')
    );
    mockedLoadJson.mockResolvedValueOnce(cachedCountries);
    mockedFetch().mockRejectedValue(new Error('Network unavailable'));

    const action = await createStore().dispatch(fetchCountries());

    expect(fetchCountries.fulfilled.match(action)).toBe(true);
    if (fetchCountries.fulfilled.match(action)) {
      expect(action.payload.countries).toEqual(cachedCountries);
      expect(action.payload.fromCache).toBe(true);
    }
  });
});
