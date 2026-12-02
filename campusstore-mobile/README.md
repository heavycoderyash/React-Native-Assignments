# CampusStore (campusstore-mobile)

CampusStore is a mobile campus-essentials browsing app built with Expo, Expo Router and TypeScript.
Students can explore stationery, snacks, study gear, bottles and hostel room essentials.
It is a browsing interface only — no checkout, cart or backend.

## Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` / `i` for an Android emulator / iOS simulator.

## Milestones

### Assignment 1 — Static Home shell (tag: `assignment-1`)

- `src/app/index.tsx` is the CampusStore Home screen.
- `SafeAreaView` (from `react-native-safe-area-context`) keeps content clear of the notch/status bar.
- Header shows the app name, tagline "Ready for your next class" and campus location, laid out
  with horizontal rows (`flexDirection: 'row'`).
- Search area uses an uncontrolled `TextInput` with an informative placeholder.
- A `ScrollView` holds the "Shop by Category" title and introductory text (plus an info card and stat row).
- All styles live in `StyleSheet.create`; all text is wrapped in `<Text>`.
