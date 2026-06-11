# MediCore HMS — React Native (Expo) Starter

A complete Hospital Management System mobile app starter built with React Native + Expo.

## 📁 Project Structure

```
MediCoreHMS/
├── App.js                          ← Root entry point
├── package.json
├── babel.config.js
└── src/
    ├── theme/index.js              ← Colors, typography, spacing
    ├── data/mockData.js            ← All mock data (patients, doctors, etc.)
    ├── components/shared.js        ← Reusable UI components
    ├── navigation/AppNavigator.js  ← Drawer navigation setup
    └── screens/
        ├── Dashboard/DashboardScreen.js
        ├── Patients/PatientsScreen.js
        ├── Doctors/DoctorsScreen.js
        ├── Staff/StaffScreen.js
        ├── Pharmacy/PharmacyScreen.js
        ├── Lab/LabScreen.js
        ├── Wards/WardsScreen.js
        ├── Finance/FinanceScreen.js
        ├── Housekeeping/HousekeepingScreen.js
        ├── Reports/ReportsScreen.js
        └── Settings/SettingsScreen.js
```

## 🚀 How to Run

### Step 1 — Install Node.js
Download from https://nodejs.org (LTS version)

### Step 2 — Install Expo CLI
```bash
npm install -g expo-cli
```

### Step 3 — Navigate to project & install dependencies
```bash
cd MediCoreHMS
npm install
```

### Step 4 — Start the app
```bash
npx expo start
```

### Step 5 — Run on your phone
- Install **Expo Go** from App Store (iOS) or Play Store (Android)
- Scan the QR code shown in terminal

### Step 6 — Point the app to your backend
The mobile app reads the API base URL from `EXPO_PUBLIC_API_BASE_URL`.

Use one of these values depending on your setup:
- Android emulator: `http://10.0.2.2:8080/api`
- Real phone on the same Wi-Fi as your PC: `http://192.168.0.20:8080/api`
- Real phone over mobile data: `https://<public-backend-domain>/api`

Example `.env` file inside `MediCoreHMS/`:
```bash
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.20:8080/api
```

If you do not set this value on a physical device, Expo tunnel hosts like `exp.direct` will not work as your backend URL.

OR run on emulator:
- Press `a` for Android emulator
- Press `i` for iOS simulator (Mac only)

---

## 📱 Modules Included

| Module        | Features                                           |
|---------------|----------------------------------------------------|
| Dashboard     | Live stats, alerts, quick actions, patient table   |
| Patients      | Search, filter, detail modal, admit/discharge/bill |
| Doctors       | Doctor cards, shift status, nursing staff roster   |
| Staff         | All staff with roles, shifts, attendance status    |
| Pharmacy      | Inventory, low-stock alerts, prescription queue    |
| Lab           | Test orders, STAT/routine filter, radiology queue  |
| Wards         | Bed occupancy map, ward cards, status legend       |
| Finance       | Revenue charts, income breakdown, bill register    |
| Housekeeping  | Zone cleaning status, progress bars, maintenance   |
| Reports       | Report cards, export options (PDF/Excel/Email)     |
| Settings      | RBAC, hospital profile, integrations, toggles      |

## 🎨 Design System

Colors defined in `src/theme/index.js`:
- Primary Blue: `#1A73E8`
- Dark Blue: `#0D47A1` (sidebar)
- Cyan: `#00BCD4`
- Success: `#43A047`
- Warning: `#FB8C00`
- Danger: `#E53935`

## 🔧 Next Steps (Backend Integration)

1. **Replace mock data** in `src/data/mockData.js` with API calls
2. **Add authentication** screen (Login with JWT)
3. **Connect backend** (Node.js/FastAPI as per blueprint)
4. **Add real charts** using `react-native-gifted-charts` or `victory-native`
5. **Push notifications** via Expo Notifications
6. **PDF generation** via `expo-print`

## 📦 Tech Stack Used

- React Native + Expo SDK 52
- React Navigation v6 (Drawer)
- React Native Reanimated v3
- React Native Gesture Handler
