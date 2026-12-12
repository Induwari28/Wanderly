import { describe, expect, it, jest } from '@jest/globals';
import favouritesReducer, {
  hydrateFavourites,
  toggleFavouriteCountry,
} from '../favouritesSlice';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

describe('favouritesSlice', () => {
  it('hydrates saved favourite country codes', () => {
    const state = favouritesReducer(undefined, {
      type: hydrateFavourites.fulfilled.type,
      payload: ['LKA', 'JPN'],
    });
    expect(state.hydrated).toBe(true);
    expect(state.codes).toEqual(['LKA', 'JPN']);
  });

  it('adds and removes country codes on toggleFavouriteCountry.fulfilled', () => {
    const added = favouritesReducer(undefined, {
      type: toggleFavouriteCountry.fulfilled.type,
      payload: ['CHE'],
    });
    expect(added.codes).toContain('CHE');

    const removed = favouritesReducer(added, {
      type: toggleFavouriteCountry.fulfilled.type,
      payload: [],
    });
    expect(removed.codes).toHaveLength(0);
  });
});