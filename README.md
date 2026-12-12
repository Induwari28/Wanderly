# Wanderly — Personal Travel Scrapbook & Country Atlas

Wanderly is a cross-platform mobile and web travel discovery and scrapbook app built with **Expo (React Native)**, **TypeScript**, and **Redux Toolkit**. Styled with a tactile **Forest Green, Sage & Cream** scrapbook aesthetic (plus remembered **Night Forest Dark Mode**), it combines DummyJSON user authentication, live REST Countries discovery, a Digital Passport favourites collection, and an offline-capable personal travel journal with Polaroid photos.

## Core Features

- **Authentication & Secure Session**: Welcome onboarding, Registration with inline field validation, DummyJSON API login (`emilys` / `emilyspass` or locally registered accounts), secure JWT token persistence via `expo-secure-store`, and Logout.
- **World Country Explorer**: Search countries by name or capital, filter by continent (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`), and bookmark destinations directly from country cards.
- **Offline-First Resilience**: Uses a 10-field REST Countries API query with regional endpoint fallbacks, `AsyncStorage` caching, and a built-in starter atlas when offline.
- **Country Details & Passport Facts**: View flags, official names, capitals, population, currencies, languages, area, timezones, clickable border countries, bookmark toggle, and country-linked field notes.
- **My Digital Passport (Favourites)**: Dedicated Passport tab displaying saved dream destinations, live destination count, stamp badges (`Dream Stamp` / `Journaled`), and instant removal.
- **Personal Notes & Photos (Twist)**: Create, edit, and delete travel entries linked to any country, attach multiple photos from gallery or camera (`expo-image-picker`), and pin favorite entries.
- **Remembered Dark Mode & Settings**: Switch between Light Mode and Night Forest Dark Mode (persisted across restarts) and view account and storage status.

## Architecture & Key Technical Decisions

- **State Management (Redux Toolkit)**: Separated into domain slices (`authSlice`, `countriesSlice`, `favouritesSlice`, `journalSlice`, `settingsSlice`) with typed `useAppDispatch` and `useAppSelector` hooks. `countriesSlice` implements explicit `AsyncStorage` caching + regional fallback resilience so offline sessions work seamlessly.
- **Security & Storage Separation**: Authentication tokens are stored exclusively via `expo-secure-store` (iOS Keychain / Android Keystore, with web storage adapter), while non-secret user data (`favourites`, `notes`, `cachedCountries`, `themeMode`) is persisted in `AsyncStorage`.
- **Typed Navigation (React Navigation v7)**: Gates protected bottom tabs (`Explore`, `Passport`, `Scrapbook`, `Settings`) behind `AuthNavigator` (`Welcome`, `Login`, `Register`) using strict TypeScript route parameter definitions (`src/navigation/types.ts`).

## Project Structure

```text
src/
├── app/                # Redux store configuration and typed hooks
├── components/         # Reusable UI primitives (ScrapbookCard, StampBadge, ScreenContainer)
├── features/
│   ├── auth/           # WelcomeScreen, LoginScreen, RegisterScreen, authSlice
│   ├── countries/      # CountryListScreen, CountryDetailScreen, CountryCard, countriesSlice
│   ├── favourites/     # FavouritesScreen (My Digital Passport), favouritesSlice
│   ├── journal/        # JournalHomeScreen, NoteEditorScreen, journalSlice
│   └── settings/       # SettingsScreen, settingsSlice
├── navigation/         # RootNavigator (Auth gate + Bottom Tabs + Stacks) and route types
├── storage/            # Cross-platform AsyncStorage and SecureStore wrappers
├── theme/              # Light/Dark color tokens, spacing, radius, and useAppTheme hook
└── types/              # Domain TypeScript interfaces (AuthUser, Country, TravelNote, ThemeMode)