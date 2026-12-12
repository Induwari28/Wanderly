# Wanderly — Personal Travel Scrapbook & Country Atlas

Wanderly is a cross-platform mobile and web travel discovery and scrapbook app built with **Expo (React Native)**, **TypeScript**, and **Redux Toolkit**. Styled with a tactile **Forest Green, Sage & Cream** scrapbook aesthetic (plus remembered **Night Forest Dark Mode**), it combines DummyJSON user authentication, live REST Countries discovery, a Digital Passport favourites collection, and an offline-capable personal travel journal with Polaroid photos.

## Core Features

- **Authentication & Secure Session**: Welcome onboarding, Registration with inline field validation, DummyJSON API login (`emilys` / `emilyspass` or locally registered accounts), secure JWT token persistence via `expo-secure-store`, and Logout.
- **World Country Explorer**: Search countries by name or capital, filter by continent (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`), and bookmark destinations directly from country cards.
- **Offline-First Resilience**: Uses a 10-field REST Countries API query with regional endpoint fallbacks, `AsyncStorage` caching, and a built-in multi-continent starter atlas when offline.
- **Country Details & Passport Facts**: View flags, official names, capitals, population, currencies, languages, area, timezones, bookmark toggle, and country-linked field notes loaded by ISO country code (`cca3`).
- **My Digital Passport (Favourites)**: Dedicated Passport tab displaying saved dream destinations, live destination count, stamp badges (`Dream Stamp` / `Journaled`), and instant removal.
- **Personal Notes & Photos (Twist)**: Create, edit, and delete travel entries linked to any country, attach multiple photos from gallery or camera (`expo-image-picker`) with permission handling, and pin favorite entries.
- **Remembered Dark Mode & Settings**: Switch between Light Mode and Night Forest Dark Mode (persisted across restarts) and view account and storage status.

## Screenshots

| Welcome | Login | Create Account | Explore |
| :---: | :---: | :---: | :---: |
| ![Welcome](docs/screenshots/welcome.png) | ![Login](docs/screenshots/login.png) | ![Create Account](docs/screenshots/create_account.png) | ![Explore](docs/screenshots/explore.png) |

| Country Details | Digital Passport (Favourites) | Travel Scrapbook (Notes & Photos) | Settings (Dark Mode) |
| :---: | :---: | :---: | :---: |
| ![Details](docs/screenshots/details.png) | ![Passport](docs/screenshots/passport.png) | ![Scrapbook](docs/screenshots/scrapbook.png) | ![Settings](docs/screenshots/setting.png) |

## Key Decisions

1. **Redux Toolkit `createAsyncThunk` with Persistent `AsyncStorage` Atlas Caching (`countriesSlice.ts`)**: Instead of relying solely on RTK Query's in-memory cache, I implemented typed Redux Toolkit thunks (`fetchCountries`) backed by `AsyncStorage` and multi-region REST Countries fallbacks. This gives full control over partial-response merging, avoids repeated network calls on startup, and keeps the atlas browsable offline.
2. **Strict Storage Separation for Security (`storage.ts`)**: Authentication tokens are stored exclusively via `expo-secure-store` (iOS Keychain / Android Keystore, with a web storage fallback for browser testing) and cleared on logout. Non-sensitive state (`favourites`, `travelNotes`, `cachedCountries`, and `themeMode`) is persisted in `AsyncStorage` so user data survives restarts without exposing credentials.
3. **Feature-Based Folder Architecture (`src/features/*`)**: Separating `auth`, `countries`, `favourites`, `journal`, and `settings` into self-contained slices and screens keeps UI rendering decoupled from async persistence logic and makes individual reducers (`authSlice`, `countriesSlice`, `favouritesSlice`, `journalSlice`) and reusable components (`StampBadge`) straightforward to unit-test with Jest.
4. **Personal Notes & Photos Twist with Base64 Persistence (`NoteEditorScreen.tsx`)**: Field notes are linked by immutable ISO `cca3` country codes so entries remain consistent across navigation and restarts. Using `expo-image-picker` with explicit permission checks, graceful denial alerts, and compressed base64 data URIs ensures attached Polaroid snapshots persist reliably across restarts on both mobile and web.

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
├── navigation/         # RootNavigator (Auth gate + Bottom Tabs + Stacks) and typed route params
├── storage/            # Cross-platform AsyncStorage and SecureStore wrappers
├── theme/              # Light/Dark color tokens, spacing, radius, and useAppTheme hook
└── types/              # Domain TypeScript interfaces (AuthUser, Country, TravelNote, ThemeMode)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo Go app on Android/iOS, an Android Emulator, or a modern web browser

### Installation & Running

```bash
git clone [https://github.com/Induwari28/Wanderly.git](https://github.com/Induwari28/Wanderly.git)
cd Wanderly
npm install

# Launch on Web
npx expo start --web

# Launch interactive Expo CLI (Android / iOS / Web)
npx expo start

# Run TypeScript type check
npx tsc --noEmit

# Run ESLint check
npx expo lint

# Run Jest unit & component test suites
npm test

**Yes** — add **`Getting Started`**, **`Testing & Code Quality`**, and **`License`** to your `README.md`, because your assignment rubric explicitly requires **"a README.md with setup steps"**.

**Do NOT** put the final `git add / git commit / git push` line inside `README.md` — run that line in your VS Code terminal after saving `README.md`.

### Copy-Paste These Sections to the Bottom of Your `README.md`

```markdown
## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo Go app on Android/iOS, an Android Emulator, or a modern web browser

### Installation & Running

```bash
git clone [https://github.com/Induwari28/Wanderly.git](https://github.com/Induwari28/Wanderly.git)
cd Wanderly
npm install

```

Start the development server:

```bash
# Launch on Web
npx expo start --web

# Launch interactive Expo CLI (Android / iOS / Web)
npx expo start

```

### Demo Credentials

* **DummyJSON API Login**: `emilys` / `emilyspass`
* **Local Registration**: Tap **Create Account** on the Welcome screen to register with your own name, email, and password.

## Testing & Code Quality

```bash
# Run TypeScript type check
npx tsc --noEmit

# Run ESLint check
npx expo lint

# Run Jest unit & component test suites
npm test

```

## License

This project is licensed under the MIT License — see the [LICENSE](https://www.google.com/search?q=LICENSE) file for details.

```

---

### Run This in Your Terminal (Not in `README.md`)
After saving `README.md`, run this in `C:\Users\ASUS\Desktop\Coding\Wanderly`:

```cmd
git add README.md docs/screenshots && git commit -m "docs: finalize README with setup guide, Key Decisions, and screenshots" && git push -u origin main

```