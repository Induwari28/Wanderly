import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { store } from './src/app/store';
import { hydrateAuth } from './src/features/auth/authSlice';
import { hydrateFavourites } from './src/features/favourites/favouritesSlice';
import { hydrateJournal } from './src/features/journal/journalSlice';
import { hydrateSettings } from './src/features/settings/settingsSlice';
import { RootNavigator } from './src/navigation/RootNavigator';

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.settings.themeMode);

  useEffect(() => {
    void dispatch(hydrateAuth());
    void dispatch(hydrateFavourites());
    void dispatch(hydrateSettings());
    void dispatch(hydrateJournal());
  }, [dispatch]);

  return (
    <>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}