# AI Assistance & Engineering Log (`AI_USAGE.md`)

## 1. How AI Tools Were Used
- **Architecture & Scaffolding**: Used AI assistance (Gemini & GitHub Copilot) to structure the feature-based folder layout (`src/features/auth`, `countries`, `favourites`, `journal`, `settings`), TypeScript navigation parameter types, and Redux Toolkit slices.
- **UI Styling & Theme Tokens**: Generated initial boilerplate for the Forest Green / Sage / Cream scrapbook palette (`src/theme/tokens.ts`) and reusable card/badge primitives (`ScrapbookCard`, `StampBadge`).
- **Test Configuration**: Assisted in drafting Jest unit tests for Redux slices (`journalSlice`, `favouritesSlice`, `authSlice`) and component rendering (`StampBadge`).

## 2. Manual Corrections & Engineering Decisions Made
1. **REST Countries API Field Limit & Offline Resilience (`countriesSlice.ts`)**:
   - *Initial AI Output*: Queried `https://restcountries.com/v3.1/all` without field filtering, which failed in the browser/Expo environment due to REST Countries' strict 10-field requirement on `/all` and caused blank error screens when offline.
   - *Correction Made*: Restricted the query to the exact 10 required fields (`cca3,name,capital,region,subregion,population,area,flags,currencies,languages`), added automatic fallback queries across the 5 regional endpoints, and layered `AsyncStorage` caching plus a built-in starter atlas so the app never fails with a blank screen.
2. **Cross-Platform Secure Storage (`storage.ts`)**:
   - *Initial AI Output*: Used `expo-secure-store` directly across all platforms, which threw runtime errors when testing on Expo Web because `SecureStore` is native-only (iOS Keychain / Android Keystore).
   - *Correction Made*: Built a platform-aware storage wrapper in `src/storage/storage.ts` that uses `expo-secure-store` on iOS/Android for authentication tokens while gracefully falling back on web, keeping non-secret app data (`favourites`, `notes`, `cachedCountries`) in `AsyncStorage`.
3. **Jest ESM Transpilation & Native Module Mocks (`package.json` & `__tests__`)**:
   - *Initial AI Output*: Default `jest-expo` configuration failed with `createRequireEsmError` on `react-redux` v9 and native module errors on `@react-native-async-storage/async-storage`.
   - *Correction Made*: Updated `transformIgnorePatterns` in `package.json` to transpile `@reduxjs/toolkit`, `react-redux`, and `immer`, and added explicit Jest mocks for `AsyncStorage` and `expo-secure-store` so all unit and component test suites run reliably in CI/local environments.