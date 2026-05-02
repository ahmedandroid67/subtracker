# SubTracker Mobile App

React Native / Expo app for SubTracker — same data, same backend, native Android & iOS experience.

## Setup

### 1. Configure the backend URL

Open `app.json` and replace the placeholder with your actual backend URL:

```json
"extra": {
  "apiUrl": "https://YOUR-REPLIT-APP.replit.app/api"
}
```

To find your backend URL: open your Replit project → click the Backend API workflow → copy the public URL from the address bar (it ends in `.replit.dev`). Add `/api` at the end.

### 2. Add app icons & splash screen

Place the following images in the `assets/` folder:
- `icon.png` — 1024×1024 app icon
- `splash.png` — 1242×2436 splash screen
- `adaptive-icon.png` — 1024×1024 Android adaptive icon foreground

You can copy `pwa-512x512.png` from `frontend/public/` as a starting point.

### 3. Install dependencies

```bash
cd mobile
npm install
```

### 4. Run the app

```bash
# Start dev server (scan QR code with Expo Go app on your phone)
npm start

# Or run directly on Android emulator
npm run android
```

## Project Structure

```
mobile/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout + auth guard
│   ├── login.tsx           # Login screen
│   └── (tabs)/
│       ├── _layout.tsx     # Bottom tab bar
│       ├── index.tsx       # Dashboard (stats + upcoming)
│       ├── subscriptions.tsx  # All subscriptions list
│       └── profile.tsx     # User profile + logout
├── src/
│   ├── config.ts           # API URL + theme colors
│   ├── types/index.ts      # Shared TypeScript types
│   ├── services/api.ts     # API calls (mirrors web app)
│   ├── context/AuthContext.tsx  # Auth state + SecureStore
│   └── components/
│       ├── StatsCard.tsx
│       └── SubscriptionCard.tsx
├── assets/                 # App icons + splash (add your own)
├── app.json                # Expo config
└── package.json
```

## Publishing to Play Store

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. Configure: `eas build:configure`
4. Build APK: `eas build --platform android --profile preview`
5. Submit: `eas submit --platform android`

## Notes

- Subscriptions can be viewed and deleted in the mobile app
- To **add or edit** subscriptions, use the web app — full form UI is on the web
- Token is stored securely using `expo-secure-store` (device keychain)
- The app shares the exact same backend and user accounts as the web app
