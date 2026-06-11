// import React, { useState, useRef, useEffect } from 'react';
// import {
//   View, Text, StyleSheet, TouchableOpacity, Platform,
//   Animated, Image,
// } from 'react-native';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { Colors, Shadows } from '../theme';
// import { useAuth } from '../context/AuthContext';

// // ── Screens ────────────────────────────────────────────────────────────────
// import DashboardScreen    from '../screens/Dashboard/DashboardScreen';
// import PatientsScreen     from '../screens/Patients/PatientsScreen';
// import DoctorsScreen      from '../screens/Doctors/DoctorsScreen';
// import StaffScreen        from '../screens/Staff/StaffScreen';
// import PharmacyScreen     from '../screens/Pharmacy/PharmacyScreen';
// import LabScreen          from '../screens/Lab/LabScreen';
// import WardsScreen        from '../screens/Wards/WardsScreen';
// import FinanceScreen      from '../screens/Finance/FinanceScreen';
// import HousekeepingScreen from '../screens/Housekeeping/HousekeepingScreen';
// import ReportsScreen      from '../screens/Reports/ReportsScreen';
// import SettingsScreen     from '../screens/Settings/SettingsScreen';
// import LoginScreen        from '../screens/Auth/LoginScreen';
// import CreateAccountScreen from '../screens/Auth/CreateAccountScreen';
// import SplashScreen       from '../screens/Splash/SplashScreen';

// const Tab   = createBottomTabNavigator();
// const Stack = createNativeStackNavigator();

// // ── Logo image (actual PNG) ────────────────────────────────────────────────
// const LOGO = require('../assets/hospioonelogo.png');

// // ── Animated Header Logo ───────────────────────────────────────────────────
// function HeaderLogo() {
//   const pulse = useRef(new Animated.Value(1)).current;

//   useEffect(() => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulse, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
//         Animated.timing(pulse, { toValue: 1,    duration: 1200, useNativeDriver: true }),
//       ])
//     ).start();
//   }, []);

//   return (
//     <Animated.View style={[headerStyles.logoWrap, { transform: [{ scale: pulse }] }]}>
//       <Image source={LOGO} style={headerStyles.logoImg} />
//     </Animated.View>
//   );
// }

// // ── Custom Tab Bar with animations ────────────────────────────────────────
// const TAB_CONFIG = {
//   Dashboard: { icon: '🏠', label: 'Home'     },
//   Patients:  { icon: '🧑‍🤝‍🧑', label: 'Patients' },
//   Doctors:   { icon: '👨‍⚕️', label: 'Doctors'  },
//   Finance:   { icon: '💰', label: 'Finance'  },
//   More:      { icon: '☰',  label: 'More'     },
// };

// function AnimatedTabItem({ route, focused, onPress, tabConfig }) {
//   const scaleAnim  = useRef(new Animated.Value(1)).current;
//   const dotOpacity = useRef(new Animated.Value(focused ? 1 : 0)).current;
//   const bgScale    = useRef(new Animated.Value(focused ? 1 : 0)).current;

//   useEffect(() => {
//     Animated.parallel([
//       Animated.spring(bgScale, { toValue: focused ? 1 : 0, friction: 6, tension: 100, useNativeDriver: true }),
//       Animated.timing(dotOpacity, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: true }),
//     ]).start();
//   }, [focused]);

//   const handlePress = () => {
//     Animated.sequence([
//       Animated.timing(scaleAnim, { toValue: 0.82, duration: 80, useNativeDriver: true }),
//       Animated.spring(scaleAnim, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }),
//     ]).start();
//     onPress();
//   };

//   return (
//     <TouchableOpacity style={tabStyles.tab} onPress={handlePress} activeOpacity={1}>
//       <Animated.View style={{ transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
//         {/* Active pill background */}
//         <Animated.View style={[tabStyles.activePill, {
//           transform: [{ scale: bgScale }],
//           opacity: bgScale,
//         }]} />

//         <Text style={[tabStyles.tabIcon, focused && tabStyles.tabIconActive]}>
//           {tabConfig.icon}
//         </Text>
//         <Text style={[tabStyles.tabLabel, focused && tabStyles.tabLabelActive]}>
//           {tabConfig.label}
//         </Text>

//         {/* Active dot */}
//         <Animated.View style={[tabStyles.activeDot, { opacity: dotOpacity }]} />
//       </Animated.View>
//     </TouchableOpacity>
//   );
// }

// function CustomTabBar({ state, descriptors, navigation }) {
//   const primaryTabs = ['Dashboard', 'Patients', 'Doctors', 'Finance', 'More'];

//   return (
//     <View style={tabStyles.container}>
//       {state.routes
//         .filter(route => primaryTabs.includes(route.name))
//         .map((route) => {
//           const focused = state.index === state.routes.indexOf(route);
//           const tabConfig = TAB_CONFIG[route.name];
//           if (!tabConfig) return null;

//           const onPress = () => {
//             const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
//             if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
//           };

//           return (
//             <AnimatedTabItem
//               key={route.key}
//               route={route}
//               focused={focused}
//               onPress={onPress}
//               tabConfig={tabConfig}
//             />
//           );
//         })}
//     </View>
//   );
// }

// // ── "More" screen ──────────────────────────────────────────────────────────
// function MoreScreen({ navigation }) {
//   const { user, logout } = useAuth();
//   const initials = user?.hospitalName
//     ? user.hospitalName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
//     : 'HO';

//   const modules = [
//     { icon: '💊', name: 'Pharmacy',     screen: 'Pharmacy',     color: Colors.success  },
//     { icon: '🧪', name: 'Lab',          screen: 'Lab',          color: Colors.purple   },
//     { icon: '🛏️', name: 'Wards',        screen: 'Wards',        color: Colors.teal     },
//     { icon: '👥', name: 'Staff',        screen: 'Staff',        color: Colors.primary  },
//     { icon: '🧹', name: 'Housekeeping', screen: 'Housekeeping', color: Colors.warning  },
//     { icon: '📊', name: 'Reports',      screen: 'Reports',      color: Colors.cyan     },
//     { icon: '⚙️', name: 'Settings',     screen: 'Settings',     color: Colors.textSecondary },
//   ];

//   // Staggered entrance animations
//   const anims = useRef(modules.map(() => new Animated.Value(0))).current;
//   const headerAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
//     Animated.stagger(60,
//       anims.map(a => Animated.spring(a, { toValue: 1, friction: 6, tension: 100, useNativeDriver: true }))
//     ).start();
//   }, []);

//   return (
//     <View style={moreStyles.container}>
//       {/* Header */}
//       <Animated.View style={[moreStyles.header, {
//         opacity: headerAnim,
//         transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
//       }]}>
//         <Image source={LOGO} style={moreStyles.headerLogo} />
//         <View style={{ flex: 1 }}>
//           <Text style={moreStyles.hospitalName} numberOfLines={1}>
//             {user?.hospitalName || 'HospioOne'}
//           </Text>
//           <Text style={moreStyles.email}>{user?.email || 'admin@hospital.com'}</Text>
//         </View>
//         <View style={moreStyles.avatar}>
//           <Text style={moreStyles.avatarText}>{initials}</Text>
//         </View>
//       </Animated.View>

//       {/* Module Grid */}
//       <View style={moreStyles.grid}>
//         {modules.map((m, i) => (
//           <Animated.View key={m.screen} style={{
//             transform: [{
//               scale: anims[i],
//             }, {
//               translateY: anims[i].interpolate({ inputRange: [0, 1], outputRange: [30, 0] }),
//             }],
//             opacity: anims[i],
//             width: '30%', flexGrow: 1,
//           }}>
//             <TouchableOpacity
//               style={moreStyles.card}
//               onPress={() => navigation.navigate(m.screen)}
//               activeOpacity={0.75}
//             >
//               <View style={[moreStyles.cardIcon, { backgroundColor: m.color + '18' }]}>
//                 <Text style={moreStyles.cardEmoji}>{m.icon}</Text>
//               </View>
//               <Text style={moreStyles.cardLabel}>{m.name}</Text>
//             </TouchableOpacity>
//           </Animated.View>
//         ))}

//         {/* Logout */}
//         <Animated.View style={{
//           transform: [{ scale: anims[anims.length - 1] ?? new Animated.Value(1) }],
//           width: '30%', flexGrow: 1,
//         }}>
//           <TouchableOpacity style={moreStyles.card} onPress={logout} activeOpacity={0.75}>
//             <View style={[moreStyles.cardIcon, { backgroundColor: Colors.danger + '18' }]}>
//               <Text style={moreStyles.cardEmoji}>🚪</Text>
//             </View>
//             <Text style={[moreStyles.cardLabel, { color: Colors.danger }]}>Logout</Text>
//           </TouchableOpacity>
//         </Animated.View>
//       </View>
//     </View>
//   );
// }

// // ── Header title component (logo only, no text) ────────────────────────────
// function HeaderLogoOnly() {
//   return (
//     <View style={headerStyles.centerWrap}>
//       <Image source={LOGO} style={headerStyles.centerLogo} />
//     </View>
//   );
// }

// // ── Main Tab Navigator ─────────────────────────────────────────────────────
// function MainTabs() {
//   return (
//     <Tab.Navigator
//       tabBar={props => <CustomTabBar {...props} />}
//       screenOptions={{
//         headerStyle: {
//           backgroundColor: Colors.primaryDark,
//           elevation: 0,
//           shadowOpacity: 0,
//           height: 64,
//         },
//         headerTintColor: '#fff',
//         // Logo on LEFT, screen title removed (no text in header)
//         headerLeft: () => <HeaderLogo />,
//         headerTitle: () => null,   // ← removes any title text from header
//         headerRight: () => null,
//       }}
//     >
//       <Tab.Screen name="Dashboard"    component={DashboardScreen}    />
//       <Tab.Screen name="Patients"     component={PatientsScreen}     />
//       <Tab.Screen name="Doctors"      component={DoctorsScreen}      />
//       <Tab.Screen name="Finance"      component={FinanceScreen}      />
//       <Tab.Screen name="More"         component={MoreScreen}         />

//       {/* Hidden from tab bar — accessible via navigation.navigate */}
//       <Tab.Screen name="Staff"        component={StaffScreen}        options={{ tabBarButton: () => null }} />
//       <Tab.Screen name="Pharmacy"     component={PharmacyScreen}     options={{ tabBarButton: () => null }} />
//       <Tab.Screen name="Lab"          component={LabScreen}          options={{ tabBarButton: () => null }} />
//       <Tab.Screen name="Wards"        component={WardsScreen}        options={{ tabBarButton: () => null }} />
//       <Tab.Screen name="Housekeeping" component={HousekeepingScreen} options={{ tabBarButton: () => null }} />
//       <Tab.Screen name="Reports"      component={ReportsScreen}      options={{ tabBarButton: () => null }} />
//       <Tab.Screen name="Settings"     component={SettingsScreen}     options={{ tabBarButton: () => null }} />
//     </Tab.Navigator>
//   );
// }

// // ── Auth Stack ─────────────────────────────────────────────────────────────
// function AuthStack() {
//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="Login"         component={LoginScreen}         />
//       <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
//     </Stack.Navigator>
//   );
// }

// // ── Root Navigator (with Splash) ───────────────────────────────────────────
// export default function AppNavigator() {
//   const { user } = useAuth();
//   const [showSplash, setShowSplash] = useState(true);

//   if (showSplash) {
//     return <SplashScreen onFinish={() => setShowSplash(false)} />;
//   }

//   return user ? <MainTabs /> : <AuthStack />;
// }

// // ─── Styles ────────────────────────────────────────────────────────────────
// const tabStyles = StyleSheet.create({
//   container: {
//     flexDirection: 'row',
//     backgroundColor: Colors.tabBg,
//     paddingBottom: Platform.OS === 'ios' ? 26 : 10,
//     paddingTop: 8,
//     paddingHorizontal: 4,
//     borderTopWidth: 1,
//     borderTopColor: Colors.border,
//     ...Shadows.tab,
//   },
//   tab: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 4,
//   },
//   activePill: {
//     position: 'absolute',
//     width: 52, height: 32,
//     borderRadius: 16,
//     backgroundColor: Colors.primary + '18',
//     top: -2,
//   },
//   tabIcon:      { fontSize: 20, zIndex: 1 },
//   tabIconActive:{ fontSize: 21, zIndex: 1 },
//   tabLabel:     { fontSize: 10, fontWeight: '600', color: Colors.tabInactive, marginTop: 3, zIndex: 1 },
//   tabLabelActive:{ color: Colors.tabActive, fontWeight: '700' },
//   activeDot:    { width: 4, height: 4, borderRadius: 2, backgroundColor: Colors.tabActive, marginTop: 2 },
// });

// const headerStyles = StyleSheet.create({
//   logoWrap: {
//     marginLeft: 14,
//     width: 44, height: 44,
//     alignItems: 'center', justifyContent: 'center',
//   },
//   logoImg: {
//     width: 44, height: 44, resizeMode: 'contain',
//   },
//   centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
//   centerLogo: { width: 120, height: 40, resizeMode: 'contain' },
// });

// const moreStyles = StyleSheet.create({
//   container:    { flex: 1, backgroundColor: Colors.background },
//   header: {
//     flexDirection: 'row', alignItems: 'center',
//     backgroundColor: Colors.primaryDark,
//     paddingHorizontal: 20, paddingVertical: 16,
//     gap: 12,
//   },
//   headerLogo:   { width: 44, height: 44, resizeMode: 'contain' },
//   avatar: {
//     width: 40, height: 40, borderRadius: 20,
//     backgroundColor: Colors.cyan,
//     justifyContent: 'center', alignItems: 'center',
//   },
//   avatarText:   { color: '#fff', fontWeight: '800', fontSize: 15 },
//   hospitalName: { color: '#fff', fontWeight: '700', fontSize: 15 },
//   email:        { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 2 },
//   grid: {
//     flexDirection: 'row', flexWrap: 'wrap',
//     padding: 16, gap: 12,
//   },
//   card: {
//     backgroundColor: Colors.white,
//     borderRadius: 16, padding: 16,
//     alignItems: 'center',
//     shadowColor: Colors.primary,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.07,
//     shadowRadius: 6,
//     elevation: 2,
//   },
//   cardIcon:  { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
//   cardEmoji: { fontSize: 24 },
//   cardLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' },
// });

import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
  Image,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Colors, Shadows } from "../theme";
import { useAuth } from "../context/AuthContext";

// Screens
import DashboardScreen from "../screens/Dashboard/DashboardScreen";
import BookAppointmentScreen from "../screens/BookAppointmentScreen";
import OperationTheaterScreen from "../screens/OperationTheaterScreen";
import BloodBankScreen from "../screens/BloodBankScreen";
import DischargeScreen from "../screens/DischargeScreen";
import PatientsScreen from "../screens/Patients/PatientsScreen";
import DoctorsScreen from "../screens/Doctors/DoctorsScreen";
import AddPatientScreen from "../screens/Patients/AddPatientScreen";
import AddDoctorScreen from "../screens/Doctors/AddDoctorScreen";
import AddNurseScreen from "../screens/Staff/AddNurseScreen";
import AddSecurityScreen from "../screens/Staff/AddSecurityScreen";
import AddCleaningStaffScreen from "../screens/Staff/AddCleaningStaffScreen";
import RazorpayPaymentScreen from "../screens/RazorpayPaymentScreen";
import LabReportsScreen from "../screens/Lab/LabReportsScreen";
import LabTestsScreen from "../screens/Lab/LabTestsScreen";
import StaffScreen from "../screens/Staff/StaffScreen";
import PharmacyScreen from "../screens/Pharmacy/PharmacyScreen";
import LabScreen from "../screens/Lab/LabScreen";
import WardsScreen from "../screens/Wards/WardsScreen";
import FinanceScreen from "../screens/Finance/FinanceScreen";
import HousekeepingScreen from "../screens/Housekeeping/HousekeepingScreen";
import ReportsScreen from "../screens/Reports/ReportsScreen";
import SettingsScreen from "../screens/Settings/SettingsScreen";
import BackupDataScreen from "../screens/BackupDataScreen";
import LoginScreen from "../screens/Auth/LoginScreen";
import CreateAccountScreen from "../screens/Auth/CreateAccountScreen";
import ForgotPasswordScreen from "../screens/Auth/ForgotPasswordScreen";
import SplashScreen from "../screens/Splash/SplashScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const LOGO = require("../assets/hospioonelogo.png");

function HeaderLogo() {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View
      style={[headerStyles.logoWrap, { transform: [{ scale: pulse }] }]}
    >
      <Image source={LOGO} style={headerStyles.logoImg} />
    </Animated.View>
  );
}

const TAB_CONFIG = {
  Dashboard: { icon: "🏠", label: "Home" },
  Patients: { icon: "🛏️", label: "Patients" },
  Doctors: { icon: "👨‍⚕️", label: "Doctors" },
  Finance: { icon: "💰", label: "Finance" },
  Settings: { icon: "⚙️", label: "Settings" },
};

function AnimatedTabItem({ route, focused, onPress, tabConfig }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const dotOpacity = useRef(new Animated.Value(focused ? 1 : 0)).current;
  const bgScale = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(bgScale, {
        toValue: focused ? 1 : 0,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(dotOpacity, {
        toValue: focused ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.82,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 200,
        useNativeDriver: true,
      }),
    ]).start();

    onPress();
  };

  return (
    <TouchableOpacity
      style={tabStyles.tab}
      onPress={handlePress}
      activeOpacity={1}
    >
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          alignItems: "center",
        }}
      >
        <Animated.View
          style={[
            tabStyles.activePill,
            {
              transform: [{ scale: bgScale }],
              opacity: bgScale,
            },
          ]}
        />

        <Text style={[tabStyles.tabIcon, focused && tabStyles.tabIconActive]}>
          {tabConfig.icon}
        </Text>

        <Text style={[tabStyles.tabLabel, focused && tabStyles.tabLabelActive]}>
          {tabConfig.label}
        </Text>

        <Animated.View style={[tabStyles.activeDot, { opacity: dotOpacity }]} />
      </Animated.View>
    </TouchableOpacity>
  );
}

function CustomTabBar({ state, navigation }) {
  const primaryTabs = [
    "Dashboard",
    "Patients",
    "Doctors",
    "Finance",
    "Settings",
  ];

  return (
    <View style={tabStyles.container}>
      {state.routes
        .filter((route) => primaryTabs.includes(route.name))
        .map((route) => {
          const focused = state.index === state.routes.indexOf(route);
          const tabConfig = TAB_CONFIG[route.name];

          if (!tabConfig) return null;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <AnimatedTabItem
              key={route.key}
              route={route}
              focused={focused}
              onPress={onPress}
              tabConfig={tabConfig}
            />
          );
        })}
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.primaryDark,
          elevation: 0,
          shadowOpacity: 0,
          height: 64,
        },
        headerTintColor: "#fff",
        headerLeft: () => <HeaderLogo />,
        headerTitle: () => null,
        headerRight: () => null,
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen
        name="Appointments"
        component={BookAppointmentScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen name="Patients" component={PatientsScreen} />
      <Tab.Screen name="Doctors" component={DoctorsScreen} />
      <Tab.Screen name="Finance" component={FinanceScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
      <Tab.Screen
        name="BackupData"
        component={BackupDataScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="AddPatient"
        component={AddPatientScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="AddDoctor"
        component={AddDoctorScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="AddNurse"
        component={AddNurseScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="AddSecurity"
        component={AddSecurityScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="AddCleaningStaff"
        component={AddCleaningStaffScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="RazorpayPayment"
        component={RazorpayPaymentScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="LabReports"
        component={LabReportsScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="LabTests"
        component={LabTestsScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="OperationTheater"
        component={OperationTheaterScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="BloodBank"
        component={BloodBankScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Discharge"
        component={DischargeScreen}
        options={{ tabBarButton: () => null }}
      />

      <Tab.Screen
        name="Staff"
        component={StaffScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Pharmacy"
        component={PharmacyScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Lab"
        component={LabScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Wards"
        component={WardsScreen}
        options={{ tabBarButton: () => null }}
      />
      <Tab.Screen
        name="Security"
        component={HousekeepingScreen}
        options={{ tabBarButton: () => null, title: "Assign Task" }}
      />
      <Tab.Screen
        name="Housekeeping"
        component={HousekeepingScreen}
        options={{ tabBarButton: () => null, title: "Assign Task" }}
      />
      <Tab.Screen
        name="AddAssignTask"
        component={HousekeepingScreen}
        options={{ tabBarButton: () => null, title: "Assign Task" }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ tabBarButton: () => null }}
      />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return user ? <MainTabs key="main-tabs" /> : <AuthStack key="auth-stack" />;
}

const tabStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.tabBg,
    paddingBottom: Platform.OS === "ios" ? 26 : 10,
    paddingTop: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadows.tab,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
  activePill: {
    position: "absolute",
    width: 52,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary + "18",
    top: -2,
  },
  tabIcon: {
    fontSize: 20,
    zIndex: 1,
  },
  tabIconActive: {
    fontSize: 21,
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.tabInactive,
    marginTop: 3,
    zIndex: 1,
  },
  tabLabelActive: {
    color: Colors.tabActive,
    fontWeight: "700",
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.tabActive,
    marginTop: 2,
  },
});

const headerStyles = StyleSheet.create({
  logoWrap: {
    marginLeft: 14,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImg: {
    width: 44,
    height: 44,
    resizeMode: "contain",
  },
});
