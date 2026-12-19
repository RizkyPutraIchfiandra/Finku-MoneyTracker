# Mobile — Expo App

The primary workspace: an Expo app that stores everything on the device. No account, no backend, no env vars.

## Tech Stack

- **Expo 57** with React Native 0.86
- **Expo Router 57** for file-based routing
- **NativeWind 4** for Tailwind CSS styling
- **AsyncStorage** (`@react-native-async-storage/async-storage`) for on-device data, wrapped in `src/providers/StoreProvider.tsx`
- **TypeScript** strict mode, **lucide-react-native** for icons

## Getting Started

```bash
npm install
npx expo start        # press i (iOS), a (Android), or scan with Expo Go
```

Nothing else to configure: the app boots straight into Beranda with default categories seeded.
