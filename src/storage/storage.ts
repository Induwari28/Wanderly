import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const STORAGE_KEYS = {
  JOURNAL_NOTES: '@wanderly/journal_notes_v1',
  CACHED_COUNTRIES: '@wanderly/cached_countries_v1',
  THEME_MODE: 'wanderly_theme_mode',
  TRAVELER_ALIAS: 'wanderly_traveler_alias',
} as const;

export async function saveJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function loadJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function saveSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(`@secure_fallback/${key}`, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function loadSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(`@secure_fallback/${key}`);
  }
  return SecureStore.getItemAsync(key);
}