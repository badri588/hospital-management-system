import 'react-native-gesture-handler';

import React, { useEffect } from 'react';
import { View, useWindowDimensions, Platform } from 'react-native';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { HospitalDataProvider } from './src/context/HospitalDataContext';
import AppNavigator from './src/navigation/AppNavigator';
import { ToastProvider } from './src/components/shared';

const lightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F2F5FF',
    card: '#FFFFFF',
    text: '#0D1B6E',
    border: '#DDE3F5',
    primary: '#1A3DBF',
  },
};

const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#081125',
    card: '#111B33',
    text: '#F4F7FF',
    border: '#24314F',
    primary: '#6EA8FF',
  },
};

function AppShell() {
  const { themeMode, user } = useAuth();
  const isDark = themeMode === 'dark';
  const dimensions = useWindowDimensions();
  const accountKey = user?.accountKey || user?.id || user?.phone || user?.email || 'guest';

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.body.style.backgroundColor = isDark ? '#081125' : '#F2F5FF';
      document.body.style.color = isDark ? '#F4F7FF' : '#0D1B6E';
    }
  }, [isDark]);

  return (
    <HospitalDataProvider key={accountKey}>
      <NavigationContainer theme={isDark ? darkTheme : lightTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={isDark ? '#081125' : '#0D1B6E'} />
        <View style={{ flex: 1, backgroundColor: isDark ? '#081125' : '#F2F5FF' }}>
          <ToastProvider>
          <AppNavigator key={`${accountKey}-${themeMode}`} />
          </ToastProvider>
        </View>
      </NavigationContainer>
    </HospitalDataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
