import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const STORAGE_KEYS = {
  CACHED_COUNTRIES: 'wanderly_cached_countries_v1',
  TRAVEL_NOTES: 'wanderly_travel_notes_v1',
  FAVOURITES: 'wanderly_favourites_v1',
  THEME_MODE: 'wanderly_theme_mode_v1',
  TRAVELER_NAME: 'wanderly_traveler_name_v1',
  AUTH_TOKEN: 'wanderly_auth_token_v1',
  AUTH_USER: 'wanderly_auth_user_v1',
  REGISTERED_USERS: 'wanderly_registered_users_v1',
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
    await AsyncStorage.setItem(`secure_${key}`, value);
    return;
  }
  const SecureStore = await import('expo-secure-store');
  await SecureStore.setItemAsync(key, value);
}

export async function loadSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(`secure_${key}`);
  }
  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(key);
}

export async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(`secure_${key}`);
    return;
  }
  const SecureStore = await import('expo-secure-store');
  await SecureStore.deleteItemAsync(key);
}