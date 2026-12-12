# Wanderly — Personal Travel Scrapbook & Country Atlas

Wanderly is a cross-platform mobile and web travel journal built with **Expo (React Native)**, **TypeScript**, and **Redux Toolkit**. Styled with a tactile **Forest Green, Sage & Cream** scrapbook aesthetic (with remembered **Night Forest Dark Mode**), it combines live destination discovery from the REST Countries API with an offline-capable personal journal and Polaroid photo archive.

## Key Features

- **World Country Explorer**: Browse destinations with instant search by country name or capital, continent filter chips (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`), and bookmark/note indicators.
- **Offline-First Resilience**: Automatically caches REST Countries API responses in `AsyncStorage` with regional endpoint fallbacks and a built-in starter atlas when offline.
- **Passport Country Details**: View official names, flags, capitals, population, currencies, spoken languages, area, timezones, clickable neighboring border chips, and country-specific field notes.
- **Scrapbook Field Notes & Polaroid Photos**: Create, edit, and delete personal travel entries linked to any country, attach multiple photos from the gallery or device camera (`expo-image-picker`), and pin favorite destinations.
- **Unified Scrapbook Archive**: Track travel statistics (unique countries visited, total field notes, snapshots captured) and filter entries by **All Entries** or **Favorites**.
- **Remembered Dark Mode & Traveler Identity**: Toggle between warm parchment Light Mode and Night Forest Dark Mode and customize your passport holder name, persisted across restarts via `expo-secure-store` (with web storage fallback).

## Tech Stack

- **Framework**: Expo SDK 58, React Native, React 19, TypeScript
- **State Management**: Redux Toolkit (`countriesSlice`, `journalSlice`, `settingsSlice`) & React Redux
- **Navigation**: React Navigation v7 (Bottom Tabs + Native Stacks)
- **Persistence & Media**: `@react-native-async-storage/async-storage`, `expo-secure-store`, `expo-image-picker`
- **Testing**: Jest (`jest-expo`) & React Native Testing Library

## Project Structure

```text
src/
├── app/                # Redux store configuration and typed hooks
├── components/         # Reusable scrapbook UI primitives (ScrapbookCard, StampBadge, ScreenContainer)
├── features/
│   ├── countries/      # CountryListScreen, CountryDetailScreen, CountryCard, countriesSlice
│   ├── journal/        # JournalHomeScreen, NoteEditorScreen, journalSlice
│   └── settings/       # SettingsScreen, settingsSlice
├── navigation/         # RootNavigator (tabs + stacks) and route param types
├── storage/            # Cross-platform AsyncStorage and SecureStore wrappers
├── theme/              # Light/Dark color tokens, spacing, radius, and useAppTheme hook
└── types/              # Domain TypeScript interfaces (Country, TravelNote, ThemeMode)