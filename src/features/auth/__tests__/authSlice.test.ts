import { describe, expect, it, jest } from '@jest/globals';
import { configureStore } from '@reduxjs/toolkit';
import { loadJson, loadSecureItem } from '../../../storage/storage';
import authReducer, {
  clearAuthError,
  hydrateAuth,
  loginUser,
  logoutUser,
} from '../authSlice';

jest.mock('../../../storage/storage', () => ({
  STORAGE_KEYS: {
    AUTH_TOKEN: 'auth-token',
    AUTH_USER: 'auth-user',
    REGISTERED_USERS: 'registered-users',
  },
  loadJson: jest.fn(() => Promise.resolve(null)),
  loadSecureItem: jest.fn(() => Promise.resolve(null)),
  saveJson: jest.fn(() => Promise.resolve()),
  saveSecureItem: jest.fn(() => Promise.resolve()),
  deleteSecureItem: jest.fn(() => Promise.resolve()),
}));

describe('authSlice', () => {
  it('hydrates a signed-out state when persisted auth data is corrupt', async () => {
    jest.mocked(loadSecureItem).mockResolvedValueOnce('saved-token');
    jest.mocked(loadJson).mockResolvedValueOnce({ username: 42 });
    const authStore = configureStore({ reducer: authReducer });

    const result = await authStore.dispatch(hydrateAuth());

    expect(hydrateAuth.fulfilled.match(result)).toBe(true);
    expect(authStore.getState().hydrated).toBe(true);
    expect(authStore.getState().user).toBeNull();
  });

  it('records a hydration error without rejecting the dispatch promise', async () => {
    jest.mocked(loadSecureItem).mockRejectedValueOnce(new Error('storage error'));
    const authStore = configureStore({ reducer: authReducer });

    const result = await authStore.dispatch(hydrateAuth());

    expect(hydrateAuth.rejected.match(result)).toBe(true);
    expect(authStore.getState().hydrated).toBe(true);
    expect(authStore.getState().error).toBe('Unable to restore the saved session.');
  });

  it('stores authenticated user on loginUser.fulfilled and clears on logoutUser.fulfilled', () => {
    const mockUser = {
      id: 1,
      username: 'emilys',
      email: 'emily.johnson@x.dummyjson.com',
      firstName: 'Emily',
      lastName: 'Johnson',
      token: 'jwt_sample_token',
    };

    const loggedIn = authReducer(undefined, {
      type: loginUser.fulfilled.type,
      payload: mockUser,
    });
    expect(loggedIn.user?.username).toBe('emilys');
    expect(loggedIn.status).toBe('succeeded');

    const loggedOut = authReducer(loggedIn, {
      type: logoutUser.fulfilled.type,
    });
    expect(loggedOut.user).toBeNull();
    expect(loggedOut.status).toBe('idle');
  });

  it('clears authentication error messages via clearAuthError', () => {
    const errored = authReducer(undefined, {
      type: loginUser.rejected.type,
      payload: 'Invalid credentials',
    });
    expect(errored.error).toBe('Invalid credentials');

    const cleared = authReducer(errored, clearAuthError());
    expect(cleared.error).toBeNull();
  });
});