import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import countriesReducer from '../features/countries/countriesSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import journalReducer from '../features/journal/journalSlice';
import settingsReducer from '../features/settings/settingsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    countries: countriesReducer,
    favourites: favouritesReducer,
    journal: journalReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;