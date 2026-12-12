import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  deleteSecureItem,
  loadJson,
  loadSecureItem,
  saveJson,
  saveSecureItem,
  STORAGE_KEYS,
} from '../../storage/storage';
import { AuthUser } from '../../types/models';

interface RegisteredAccount {
  id: number;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface AuthState {
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  hydrated: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  hydrated: false,
  error: null,
};

function isStoredAuthUser(value: unknown): value is Omit<AuthUser, 'token'> {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === 'number' &&
    typeof user.username === 'string' &&
    typeof user.email === 'string' &&
    typeof user.firstName === 'string' &&
    typeof user.lastName === 'string'
  );
}

export const hydrateAuth = createAsyncThunk(
  'auth/hydrate',
  async (_, { rejectWithValue }) => {
    try {
      const token = await loadSecureItem(STORAGE_KEYS.AUTH_TOKEN);
      const user = await loadJson<unknown>(STORAGE_KEYS.AUTH_USER);
      if (token && isStoredAuthUser(user)) {
        return { ...user, token };
      }
      return null;
    } catch {
      return rejectWithValue('Unable to restore the saved session.');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (
    { username, password }: { username: string; password: string },
    { rejectWithValue }
  ) => {
    const cleanUser = username.trim();

    // 1. Check locally registered accounts first
    const localAccounts =
      (await loadJson<RegisteredAccount[]>(STORAGE_KEYS.REGISTERED_USERS)) || [];
    const matchedLocal = localAccounts.find(
      (acc) =>
        (acc.username.toLowerCase() === cleanUser.toLowerCase() ||
          acc.email.toLowerCase() === cleanUser.toLowerCase()) &&
        acc.password === password
    );

    if (matchedLocal) {
      const authUser: AuthUser = {
        id: matchedLocal.id,
        username: matchedLocal.username,
        email: matchedLocal.email,
        firstName: matchedLocal.firstName,
        lastName: matchedLocal.lastName,
        token: `local_jwt_${Date.now()}`,
      };
      await saveSecureItem(STORAGE_KEYS.AUTH_TOKEN, authUser.token);
      await saveJson(STORAGE_KEYS.AUTH_USER, authUser);
      return authUser;
    }

    // 2. Authenticate via DummyJSON Auth API
    try {
      const res = await fetch('https://dummyjson.com/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          password,
          expiresInMins: 60,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(
          data?.message || 'Invalid username or password. Try emilys / emilyspass.'
        );
      }

      const token: string = data.accessToken || data.token || `dummy_jwt_${Date.now()}`;
      const authUser: AuthUser = {
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        token,
      };

      await saveSecureItem(STORAGE_KEYS.AUTH_TOKEN, token);
      await saveJson(STORAGE_KEYS.AUTH_USER, authUser);
      return authUser;
    } catch {
      return rejectWithValue(
        'Network error reaching authentication service. Check your connection and retry.'
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    {
      fullName,
      email,
      password,
    }: { fullName: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || 'Traveler';
    const lastName = parts.slice(1).join(' ') || 'Explorer';
    const username = cleanEmail.split('@')[0];

    const existing =
      (await loadJson<RegisteredAccount[]>(STORAGE_KEYS.REGISTERED_USERS)) || [];
    if (existing.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return rejectWithValue('An account with this email already exists.');
    }

    const newAccount: RegisteredAccount = {
      id: Date.now(),
      username,
      email: cleanEmail,
      password,
      firstName,
      lastName,
    };

    await saveJson(STORAGE_KEYS.REGISTERED_USERS, [...existing, newAccount]);

    const authUser: AuthUser = {
      id: newAccount.id,
      username: newAccount.username,
      email: newAccount.email,
      firstName: newAccount.firstName,
      lastName: newAccount.lastName,
      token: `reg_jwt_${Date.now()}`,
    };

    await saveSecureItem(STORAGE_KEYS.AUTH_TOKEN, authUser.token);
    await saveJson(STORAGE_KEYS.AUTH_USER, authUser);
    return authUser;
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await deleteSecureItem(STORAGE_KEYS.AUTH_TOKEN);
  await saveJson(STORAGE_KEYS.AUTH_USER, null);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.hydrated = true;
        state.error = null;
      })
      .addCase(hydrateAuth.rejected, (state, action) => {
        state.hydrated = true;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Unable to restore the saved session.';
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Authentication failed.';
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Registration failed.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = 'idle';
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;