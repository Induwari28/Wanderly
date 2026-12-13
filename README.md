# Wanderly — Personal Travel Scrapbook & Country Atlas

Wanderly is a cross-platform mobile and web travel discovery and scrapbook app built with **Expo (React Native)**, **TypeScript**, and **Redux Toolkit**. Styled with a tactile **Forest Green, Sage & Cream** scrapbook aesthetic (plus remembered **Night Forest Dark Mode**), it combines DummyJSON user authentication, live REST Countries discovery, a Digital Passport favourites collection, and an offline-capable personal travel journal with Polaroid photos.

## Demo Video

- **Watch the 3-Minute App Demo & Code Walkthrough**: [Wanderly Demo Video (Google Drive)](https://drive.google.com/file/d/1Vir7xhGed9VNZhljwexFnS5x5N-F3orU/view?usp=sharing)


## Core Features

- **Auth & SecureStore**: Welcome onboarding, account registration with inline validation, DummyJSON login (`emilys` / `emilyspass`), secure JWT persistence with `expo-secure-store`, and logout.
- **World Country Explorer**: Search by country or capital, filter by continent, and bookmark destinations directly from country cards.
- **Offline-First Resilience**: Load the REST Countries atlas with multi-region API fallbacks, persist a local `AsyncStorage` cache, and show starter country cards when offline.
- **Country Details**: Explore flags, official names, capitals, population, currencies, languages, area, time zones, neighbouring countries, and country-linked field notes.
- **My Digital Passport Favourites**: Save dream destinations to a passport, see destination counts and stamp badges, and remove favourites.
- **Personal Notes & Photos Twist**: Create, edit, and delete notes linked to a country; attach photos from the gallery or camera with permission handling; and pin favourite entries.
- **Remembered Dark Mode**: Switch between Light Mode and Night Forest Dark Mode, with the selected theme remembered across app restarts.

## Screenshots

| Welcome | Login | Create Account | Explore |
| :---: | :---: | :---: | :---: |
| ![Welcome screen](docs/screenshots/welcome.png) | ![Login screen](docs/screenshots/login.png) | ![Create account screen](docs/screenshots/create_account.png) | ![Country explorer screen](docs/screenshots/explore.png) |

| Country Details | Digital Passport | Travel Scrapbook | Settings |
| :---: | :---: | :---: | :---: |
| ![Country details screen](docs/screenshots/details.png) | ![Digital passport screen](docs/screenshots/passport.png) | ![Travel scrapbook screen](docs/screenshots/scrapbook.png) | ![Settings screen](docs/screenshots/setting.png) |

## Key Decisions

1. **Redux Toolkit thunks and persistent atlas caching (`countriesSlice.ts`)**: `fetchCountries` uses Redux Toolkit's `createAsyncThunk` to request the REST Countries data, fall back to regional endpoints, merge results, and persist the atlas through `AsyncStorage`. This keeps loading and error state in Redux while allowing the app to show cached or starter data offline.
2. **Separate sensitive and non-sensitive storage (`storage.ts`)**: JWT tokens use `expo-secure-store` on native platforms, while non-sensitive data such as countries, favourites, notes, and settings use `AsyncStorage`. The web implementation uses an `AsyncStorage`-backed token fallback because native secure storage is unavailable there.
3. **Feature-based architecture (`src/features/*`)**: Authentication, countries, favourites, journal, and settings each own their screens and state logic. This separates UI from feature state and persistence, and makes reducers and components easier to test with Jest.
4. **Country-keyed personal journal and persistent photos (`NoteEditorScreen.tsx`)**: Notes are associated with ISO 3166-1 alpha-3 (`cca3`) country codes so they remain linked to the right destination. The editor requests camera or gallery permissions where required and stores selected photos as base64 data URIs so they persist with the journal.

## Project Structure

```text
Wanderly/
├── assets/                 # App assets
├── docs/
│   └── screenshots/        # README screenshots
├── src/
│   ├── app/                # Redux store and typed hooks
│   ├── components/         # Shared UI components
│   ├── features/
│   │   ├── auth/           # Authentication screens and slice
│   │   ├── countries/      # Explorer, details, country cards, and slice
│   │   ├── favourites/     # Digital Passport screen and slice
│   │   ├── journal/        # Journal screens and slice
│   │   └── settings/       # Settings screen and slice
│   ├── navigation/         # Navigators and route types
│   ├── storage/            # AsyncStorage and SecureStore helpers
│   ├── theme/              # Theme colors, tokens, and hook
│   └── types/              # Shared TypeScript models
├── App.tsx
├── app.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js and npm
- A modern web browser for web development, or Expo Go / an emulator for mobile development

### Clone and install

```bash
git clone https://github.com/Induwari28/Wanderly.git
cd Wanderly
npm install
```

### Start the app

Run in a web browser:

```bash
npx expo start --web
```

Start the interactive Expo development server for web or a connected mobile target:

```bash
npx expo start
```

### Demo Credentials

Use the DummyJSON demo account to sign in:

- **Username:** `emilys`
- **Password:** `emilyspass`

You can also create a local account from the Welcome screen.

## Testing & Code Quality

```bash
npx tsc --noEmit
npx expo lint
npm test
```

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
