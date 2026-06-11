import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setApiAccountKey, setApiAuthToken } from '../services/api';

const AuthContext = createContext(null);
const unlockedFinanceAccounts = new Set();
const configuredFinanceAccounts = new Set();
const FINANCE_UNLOCK_STORAGE_KEY = 'medicore.financeUnlockedAccounts';
const FINANCE_CONFIG_STORAGE_KEY = 'medicore.financeConfiguredAccounts';
let financeUnlocksHydrated = false;
let financeUnlocksHydrating = null;

async function persistFinanceUnlocks() {
  try {
    const serialized = JSON.stringify(Array.from(unlockedFinanceAccounts));
    await AsyncStorage.setItem(FINANCE_UNLOCK_STORAGE_KEY, serialized);
  } catch {
    // Ignore persistence errors so the app can keep working offline.
  }
}

export async function hydrateFinanceUnlocks() {
  if (financeUnlocksHydrated) {
    return unlockedFinanceAccounts;
  }

  if (financeUnlocksHydrating) {
    return financeUnlocksHydrating;
  }

  financeUnlocksHydrating = (async () => {
    try {
      const stored = await AsyncStorage.getItem(FINANCE_UNLOCK_STORAGE_KEY);
      const accounts = stored ? JSON.parse(stored) : [];

      unlockedFinanceAccounts.clear();
      if (Array.isArray(accounts)) {
        accounts.forEach((accountKey) => {
          const key = String(accountKey || '').trim();
          if (key) {
            unlockedFinanceAccounts.add(key);
          }
        });
      }
    } catch {
      unlockedFinanceAccounts.clear();
    } finally {
      financeUnlocksHydrated = true;
      financeUnlocksHydrating = null;
    }

    return unlockedFinanceAccounts;
  })();

  return financeUnlocksHydrating;
}

export async function hydrateFinanceConfigurations() {
  try {
    const stored = await AsyncStorage.getItem(FINANCE_CONFIG_STORAGE_KEY);
    const accounts = stored ? JSON.parse(stored) : [];

    configuredFinanceAccounts.clear();
    if (Array.isArray(accounts)) {
      accounts.forEach((accountKey) => {
        const key = String(accountKey || '').trim();
        if (key) {
          configuredFinanceAccounts.add(key);
        }
      });
    }
  } catch {
    configuredFinanceAccounts.clear();
  }

  return configuredFinanceAccounts;
}

export function isFinanceUnlockedForAccount(accountKey) {
  return unlockedFinanceAccounts.has(String(accountKey || '').trim());
}

export function isFinanceMpinConfiguredForAccount(accountKey) {
  return configuredFinanceAccounts.has(String(accountKey || '').trim());
}

export async function setFinanceUnlockedForAccount(accountKey, unlocked = true) {
  const key = String(accountKey || '').trim();
  if (!key) return;

  if (unlocked) {
    unlockedFinanceAccounts.add(key);
  } else {
    unlockedFinanceAccounts.delete(key);
  }

  await persistFinanceUnlocks();
}

async function persistFinanceConfigurations() {
  try {
    const serialized = JSON.stringify(Array.from(configuredFinanceAccounts));
    await AsyncStorage.setItem(FINANCE_CONFIG_STORAGE_KEY, serialized);
  } catch {
    // Ignore persistence errors so finance still works online.
  }
}

export async function setFinanceMpinConfiguredForAccount(accountKey, configured = true) {
  const key = String(accountKey || '').trim();
  if (!key) return;

  if (configured) {
    configuredFinanceAccounts.add(key);
  } else {
    configuredFinanceAccounts.delete(key);
  }

  await persistFinanceConfigurations();
}

export async function clearFinanceUnlockForAccount(accountKey) {
  await setFinanceUnlockedForAccount(accountKey, false);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [themeMode, setThemeMode] = useState('light');

  useEffect(() => {
    hydrateFinanceUnlocks();
    hydrateFinanceConfigurations();
  }, []);

  const login = async (userData, token = '') => {
    const accountKey = String(
      userData?.accountKey || userData?.phone || userData?.email || userData?.id || '',
    ).trim();

    setUser({ ...userData, accountKey });
    setApiAccountKey(accountKey);
    setApiAuthToken(token);
    if (userData?.darkMode !== undefined) {
      setThemeMode(userData.darkMode ? 'dark' : 'light');
    }

    // Hydrate after the account is active so the first post-login request
    // already carries the correct account header.
    await hydrateFinanceUnlocks();
    await hydrateFinanceConfigurations();
  };

  const logout = async () => {
    const accountKey = user?.accountKey || user?.phone || user?.email || user?.id || '';
    await clearFinanceUnlockForAccount(accountKey);
    setUser(null);
    setApiAccountKey('');
    setApiAuthToken('');
    setThemeMode('light');
  };

  const updateUser = (patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const value = useMemo(
    () => ({ user, login, logout, updateUser, themeMode, setThemeMode }),
    [user, themeMode],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
