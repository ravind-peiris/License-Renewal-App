# 🚗 Vehicle Reminder (License Renewal App) — Expo React Native

A complete offline-first iOS/Android app for tracking Sri Lankan vehicle renewal dates (license, insurance, eco test) with local push notifications.

**Repository:** [ravind-peiris/License-Renewal-App](https://github.com/ravind-peiris/License-Renewal-App)

---

## ✨ Features

| Feature | Details |
|---|---|
| **Add / Edit / Delete Vehicles** | Full CRUD via AsyncStorage |
| **SL Vehicle Number Validation** | Regex-based, supports WP ABC-1234, ABC-1234, WP-1234 formats |
| **Auto Next Renewal Calculation** | Adds 1 year; rolls forward if past |
| **Push Notifications** | 7 days before each expiry (license, insurance, eco) |
| **Notification Rescheduling** | Reschedules on every app launch |
| **Urgency Highlighting** | Color-coded: 🔴 Expired · 🟠 ≤7 days · 🟡 ≤30 days · 🟢 Safe |
| **Dashboard Summary** | Shows next upcoming reminder + stats |
| **Dark Mode** | Follows system preference automatically |
| **Sorted by Urgency** | Most urgent vehicle always at top |
| **Duplicate Detection** | Prevents adding same vehicle number twice |
| **Edge Case Handling** | Past dates, invalid formats, missing permission |

---

## 📁 Project Structure

```
VehicleReminder/
├── App.tsx                         # Root entry — theme, notifications, nav
├── app.json                        # Expo config
├── package.json
├── tsconfig.json
└── src/
    ├── types/
    │   └── index.ts                # TypeScript interfaces
    ├── utils/
    │   ├── validation.ts           # Vehicle number + date validation
    │   ├── dateHelpers.ts          # Renewal calculation, urgency helpers
    │   └── theme.ts                # Light/dark themes (React Native Paper)
    ├── services/
    │   ├── storageService.ts       # AsyncStorage CRUD operations
    │   └── notificationService.ts  # Expo Notifications scheduling
    ├── hooks/
    │   └── useVehicles.ts          # Central state hook
    ├── navigation/
    │   ├── AppNavigator.tsx        # Stack navigator
    │   └── VehiclesContext.tsx     # React context for shared state
    ├── screens/
    │   ├── HomeScreen.tsx          # Vehicle list screen
    │   └── AddEditVehicleScreen.tsx # Add/edit form screen
    └── components/
        ├── VehicleCard.tsx         # List item card
        ├── RenewalBadge.tsx        # Colored urgency badge
        ├── DashboardSummary.tsx    # Top summary widget
        ├── DatePickerField.tsx     # Tappable date input with modal picker
        └── EmptyState.tsx          # Empty list placeholder
```

---

## 🚀 Running on iOS (Expo Go / Development Build)

### Prerequisites

- **Node.js** 18+ — [nodejs.org](https://nodejs.org)
- **Expo CLI** — `npm install -g expo-cli`
- **iOS Simulator** (Xcode) or physical iPhone with the **Expo Go** app

### Step 1 — Install dependencies

```bash
cd VehicleReminder
npm install
```

### Step 2 — Install expo-router entry shim (if needed)

```bash
npx expo install expo-router
```

### Step 3 — Start the dev server

```bash
npx expo start
```

Then:
- Press **`i`** to open in iOS Simulator
- Scan the QR code with **Expo Go** on your iPhone

> ⚠️ **Push notifications only work on physical devices** (not iOS Simulator). On simulator, notification scheduling will succeed but alerts won't appear.

---

## 📱 Running on Physical iPhone

### Option A — Expo Go (fastest, some limits)

1. Install **Expo Go** from the App Store
2. Run `npx expo start`
3. Scan the QR code

> Note: Expo Go supports notifications on physical devices.

### Option B — Development Build (recommended for full notification support)

1. Install EAS CLI: `npm install -g eas-cli`
2. Login: `eas login`
3. Configure: `eas build:configure`
4. Update `app.json` with your Apple Team ID and bundle ID
5. Build: `eas build --platform ios --profile development`
6. Install the `.ipa` on your device via TestFlight or direct install
7. Run: `npx expo start --dev-client`

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `expo-notifications` | Local push notification scheduling |
| `@react-native-async-storage/async-storage` | On-device data persistence |
| `react-native-paper` | Material Design 3 UI components |
| `@react-navigation/native-stack` | Screen navigation |
| `date-fns` | Date arithmetic (next renewal, days until) |
| `uuid` | Unique vehicle IDs |
| `react-native-safe-area-context` | Safe area insets (iPhone notch) |

---

## 🔧 Configuration

### Notification Timing

Edit `RENEWAL_ALERT_DAYS` in `src/utils/dateHelpers.ts` (default: **7 days**):

```ts
export const RENEWAL_ALERT_DAYS = 7;
```

### Sri Lankan Vehicle Number Formats Supported

| Format | Example |
|---|---|
| Province + Series + Number | `WP ABC-1234` |
| Province + Number | `WP-1234` |
| Series + Number | `ABC-1234` |
| Old format | `AB-1234` |
| Province digit code | `12-1234` |
| Single letter prefix | `T-1234` |

---

## 🗓 Renewal Logic

1. You enter the **date on your document** (original registration date)
2. The app finds the **next annual renewal** date (keeps adding 1 year until future)
3. A notification fires at **9:00 AM, 7 days before** that date
4. On the next app launch, all notifications are **rescheduled** automatically

---

## 🌗 Dark Mode

The app automatically switches between light and dark themes based on your iOS system setting (Settings → Display & Brightness → Dark/Light).

---

## 🛠 Troubleshooting

| Issue | Fix |
|---|---|
| Notifications not showing | Check notification permissions in Settings → Notifications |
| Date picker not working | The date picker uses a scrollable modal — scroll to find your date |
| `uuid` import error | Run `npm install react-native-get-random-values` and import it before uuid |
| Build error on `expo-router` | Use `App.tsx` entry not `expo-router/entry` — update `main` in package.json |

---

## 📝 Notes

- **No backend required** — all data lives in AsyncStorage on the device
- **Offline-first** — fully functional without internet
- **No authentication** — single-user, no login needed
- Data persists across app restarts and updates
