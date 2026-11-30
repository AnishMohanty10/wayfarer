# Wayfarer 🌍✈️

**Wayfarer** is a production-quality, offline-first personal travel and place journal mobile application built with React Native (Expo SDK 58, TypeScript).

Users capture memorable experiences consisting of high-resolution photos, personal notes, and automatic reverse-geocoded place names. Entries can be explored in a rich journal list or pinned across an interactive world map, safeguarded behind biometric authentication (Face ID / Fingerprint), and backed up locally.

---

## Architecture Overview

```
mobile/
├── src/
│   ├── app/                    # Expo Router file-based screens & layouts
│   │   ├── _layout.tsx         # Root layout (Theme, Safe Area, Biometric lock, Offline banner)
│   │   ├── (tabs)/             # Bottom tab navigator
│   │   │   ├── _layout.tsx     # Tab configuration & custom elevated Capture FAB
│   │   │   ├── index.tsx       # Journal List screen (search, filter chips, pull-to-refresh)
│   │   │   ├── map.tsx         # Interactive Map with clustered/pinned markers & preview cards
│   │   │   └── settings.tsx    # Preferences, biometrics, daily reminder & JSON export
│   │   ├── capture.tsx         # Modal capture flow (Camera, Image Picker, GPS geocoding)
│   │   ├── onboarding.tsx      # 3-step first-launch onboarding & permission education
│   │   └── entry/
│   │       ├── [id].tsx        # Entry Detail screen (deep linking: wayfarer://entry/:id)
│   │       └── edit/[id].tsx   # Edit Entry screen
│   ├── components/             # Reusable accessible UI components (AppButton, PlatformPressable, etc.)
│   ├── features/               # Feature-specific components (JournalCard, etc.)
│   ├── hooks/                  # Custom device hooks (useCamera, useLocation, useBiometrics, useNetworkStatus)
│   ├── services/               # Device & platform services (SQLite DB, FileStorage, Notifications)
│   ├── store/                  # Zustand stores (useJournalStore, useAppStore)
│   ├── theme/                  # Design tokens (palette, spacing, typography, light/dark themes)
│   ├── types/                  # TypeScript domain models
│   └── utils/                  # Haptics, date formatting, and platform utilities
├── __tests__/                  # Unit and End-to-End integration test suites
├── app.json                    # Expo config with iOS/Android permissions & config plugins
└── tsconfig.json               # TypeScript strict mode with `@/*` path aliases
```

---

## Device Permissions Matrix

| Permission | iOS Usage Description (`infoPlist`) | Android Manifest Permission | User Rationale & Just-in-Time Flow |
| :--- | :--- | :--- | :--- |
| **Camera** | `NSCameraUsageDescription`: *"Wayfarer needs access to your camera to capture journal photos of your travels."* | `android.permission.CAMERA` | Presented with a custom rationale dialog before capturing new moments in `capture.tsx`. |
| **Photo Library** | `NSPhotoLibraryUsageDescription`: *"Wayfarer needs access to your photo library to select photos for your journal entries."* | `android.permission.READ_MEDIA_IMAGES` | Requested when picking existing photos from camera roll. |
| **Foreground Location** | `NSLocationWhenInUseUsageDescription`: *"Wayfarer tags your travel journal entries with your current location and place name."* | `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` | Educated during Onboarding step 2 and in Capture flow; coordinates are reverse-geocoded to city and region. |
| **Biometrics** | `NSFaceIDUsageDescription`: *"Wayfarer uses Face ID to securely lock and protect your private travel journal."* | `USE_BIOMETRIC`, `USE_FINGERPRINT` | Optional privacy lock configured in Settings / Onboarding step 3; locks app state upon closing. |
| **Local Notifications** | System alert prompt | `POST_NOTIFICATIONS` | Configurable daily evening journaling reminder (with Android notification channel priority). |

---

## Setup & Running the App

### Prerequisites
- Node.js (v22+)
- npm or bun

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npx expo start
```

Press:
- `i` to launch in iOS Simulator
- `a` to launch in Android Emulator
- `w` to launch in Web browser

### 3. Run Typecheck & Tests
```bash
# Typecheck
npx tsc --noEmit

# Run unit tests and end-to-end integration test
npm test
```

### 4. Build Bundles (Verification)
```bash
# Verify iOS bundle
EXPO_NO_TELEMETRY=1 npx expo export --platform ios

# Verify Android bundle
EXPO_NO_TELEMETRY=1 npx expo export --platform android
```

---

## Key Features

1. **Offline-First SQLite Persistence**: Powered by `expo-sqlite` with write-ahead logging (WAL) for durability and an in-memory fallback for headless test environments.
2. **File Storage & JSON Backup**: Camera and photo-library captures are copied into the app's persistent documents directory. Users can export their entire journal as an unencrypted `.json` backup file via the native share sheet.
3. **Biometric Security**: Protects personal travel notes behind Face ID / Touch ID / Fingerprint lock. Gracefully allows passcode fallback.
4. **Deep Linking**: Configured scheme `wayfarer://` enables links such as `wayfarer://entry/:id` to open the entry detail view directly.
5. **Dark & Light Mode**: Seamlessly follows system appearance or user override via design tokens in `src/theme/tokens.ts`.
6. **Accessibility**: All buttons and interactive pressables meet the 44pt minimum touch target standard and include explicit accessibility roles and labels.
