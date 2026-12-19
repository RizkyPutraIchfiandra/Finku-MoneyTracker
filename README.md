<div align="center">

<img src="docs/assets/banner.png" alt="Finku — Jajan tracker yang ngitungin uangmu tiap hari" width="100%" />

<br />

<img src="docs/assets/logo-round.png" alt="Finku app icon" width="96" />

# Finku

**Jajan tracker yang ngitungin uangmu tiap hari.**

Set your monthly allowance and daily limit, log what you spend, and see exactly how much you can still use today.

![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Offline](https://img.shields.io/badge/Storage-On--device-3FCF8E?logo=sqlite&logoColor=white)
![NativeWind](https://img.shields.io/badge/NativeWind-Tailwind%204-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-FFD600)

<br />

### [⬇ Download APK](https://github.com/RizkyPutraIchfiandra/Finku-MoneyTracker/releases/latest/download/finku-1.1.0.apk)

Android 7+, no Expo Go needed. No account required.

</div>

---

## What you can do

- **Know your daily number:** set *uang jajan bulan ini* and *jajan harian*, and Finku works out what is still safe to spend today.
- **Log money in seconds:** amount, description, category. Expense or income, with thousand separators typed for you.
- **Read your history by day:** transactions group under each date with its own net total, so you can see which day blew the budget.
- **Mark what you owe:** flag any transaction as *hutang* and it rolls into a running debt total, separate from regular spending.
- **Make categories yours:** name, colour, and emoji, used everywhere from the add screen to the insights chart.
- **Narrow it down:** filter the history by category, by day, or both at once.
- **See the shape of your spending:** a bar chart of your biggest categories plus a savings-goal summary.
- **Top up mid-month:** logging income raises the monthly allowance, so transfers and side-job money are accounted for.

## Built with

| Technology | What it does here |
| --- | --- |
| [Expo](https://expo.dev) SDK 54 | React Native app framework, native builds, and over-the-air updates. |
| [Expo Router](https://docs.expo.dev/router/introduction/) | File-based navigation with typed routes. |
| [React Native](https://reactnative.dev) 0.81 + [TypeScript](https://www.typescriptlang.org) 5 | Build the interface and keep app code typed end to end. |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | On-device storage. No account, no server; data never leaves the phone. |
| [NativeWind](https://www.nativewind.dev) + [Tailwind CSS](https://tailwindcss.com) 4 | Utility styling shared across native and web, with the neo-brutalist design tokens. |
| [react-native-svg](https://github.com/software-mansion/react-native-svg) | Draws the category bar chart on the insights screen. |
| [lucide-react-native](https://lucide.dev) | Icon set, wired into NativeWind through `cssInterop`. |
| [EAS Build & Update](https://docs.expo.dev/eas/) | Produces the standalone Android APK and ships code-only changes without a reinstall. |

## Screens

<img src="docs/assets/mockup.png" alt="Finku di tiga layar: kategori, beranda, insights" width="100%" />

| Beranda | Add transaction | Categories | Insights |
| --- | --- | --- | --- |
| Budget panel, daily and monthly cards, history grouped by day | Expense or income, amount, description, category | Create and delete your own categories | Daily limit, category chart, savings goal |

## Getting started

### Prerequisites

- Node.js 20 or newer
- [Expo Go](https://expo.dev/go) for quick runs, or an Android device for the APK

### 1. Install

```bash
git clone https://github.com/<your-username>/finku.git
cd finku/mobile
npm install
```

### 2. Run it

```bash
npx expo start
```

Press `a` for Android, `i` for iOS, or `w` for web. No accounts, keys, or database to set up: everything is stored on the device and the app is usable straight away.

### 3. Build an APK

```bash
npx eas-cli@latest build --platform android --profile preview
```

Code-only changes afterwards ship over the air, no reinstall needed:

```bash
npx eas-cli@latest update --branch preview --message "your change" --environment preview
```

Native changes — app icon, name, package, new native modules — still need a fresh build.

## Data model

Four collections, stored as one JSON blob on the device under the AsyncStorage key `finku-data-v1`.

```
categories                transactions
├─ id            text pk  ├─ id           text pk
├─ name          text     ├─ category_id  text → categories.id (nulled when the category is deleted)
├─ color         text     ├─ amount       number
├─ emoji         text     ├─ description  text
└─ created_at    tstz     ├─ type         'income' | 'expense'
                          ├─ is_debt      boolean
budgets                   ├─ spent_at     tstz
├─ id            text pk  └─ created_at   tstz
├─ category_id   text
├─ name          text     goal (one record)
├─ monthly_limit numeric  ├─ monthly_income  number   (uang jajan bulan ini)
└─ created_at    tstz     ├─ daily_limit     number   (jajan harian)
                          ├─ monthly_goal    number
                          ├─ created_at      tstz
                          └─ updated_at      tstz
```

Debt lives on the transaction, not the category, so one food purchase can be a debt while the rest are not.

### How the numbers are worked out

| Card | Formula |
| --- | --- |
| Left to spend | total income − total expense |
| Jajan harian | `daily_limit` − expenses dated today |
| Sisa bulan ini | (`monthly_income` + income this month) − expenses this month |
| Total hutang | sum of transactions where `is_debt` is true |

Every total above is computed over the full on-device history.

## Project structure

```
.
├── mobile/                      Expo app
│   ├── app/
│   │   ├── _layout.tsx          Providers: store, theme
│   │   └── (app)/               index (beranda), add, categories, insights
│   ├── src/
│   │   ├── db/                  Row types
│   │   ├── hooks/               useStore, useTheme
│   │   ├── providers/           StoreProvider (AsyncStorage), ThemeProvider
│   │   └── lib/                 currency format, date helpers, id
│   ├── assets/                  icons, splash, favicon
│   ├── app.json                 Expo config: name, icons, updates, runtime version
│   └── eas.json                 Build profiles (all APK)
├── supabase/                    Legacy cloud schema, no longer used by the app
└── docs/
    └── FEATURES.md              Feature reference with accessibility labels
```

## Testing

Every interactive element carries an `accessibilityLabel`, which surfaces as `content-desc` on Android and `aria-label` on web. That makes the app drivable by Appium, Maestro, or Playwright without adding test IDs.

[`docs/FEATURES.md`](docs/FEATURES.md) lists every feature with its labels, validation messages, and a happy-path walkthrough.

```bash
cd mobile
npx tsc --noEmit                              # types
npx eslint app src components --ext .ts,.tsx   # lint
```

## Scripts

| Command | What it does |
| --- | --- |
| `npx expo start` | Start the dev server |
| `npx expo export -p web` | Static web build |
| `npx tsc --noEmit` | Type check |
| `npx eslint app src components --ext .ts,.tsx` | Lint |
| `npx eas-cli@latest build -p android --profile preview` | Build an APK |
| `npx eas-cli@latest update --branch preview` | Ship an OTA update |

## License

[MIT](LICENSE)
