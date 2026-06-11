import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
  ActivityIndicator,
  Switch,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  useAuth,
  clearFinanceUnlockForAccount,
  setFinanceMpinConfiguredForAccount,
} from '../../context/AuthContext';
import { settingsApi } from '../../api/settingsApi';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { user, logout, updateUser, themeMode, setThemeMode } = useAuth();
  const accountKey = String(
    user?.accountKey || user?.phone || user?.email || user?.id || '',
  ).trim();
  const isDark = themeMode === 'dark';

  const theme = useMemo(
    () => ({
      screenBg: isDark ? '#081125' : '#F2F5FF',
      cardBg: isDark ? '#111B33' : '#FFFFFF',
      cardAlt: isDark ? '#16213D' : '#F7F9FF',
      textPrimary: isDark ? '#F4F7FF' : '#0D1B6E',
      textSecondary: isDark ? '#B6C2E2' : '#546E7A',
      border: isDark ? '#24314F' : '#DDE3F5',
      chipBg: isDark ? '#16213D' : '#EEF4FF',
      accent: isDark ? '#6EA8FF' : '#1A3DBF',
      danger: '#E74C3C',
    }),
    [isDark],
  );

  const [loading, setLoading] = useState(false);
  const [profileDetailsModal, setProfileDetailsModal] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [mpinModal, setMpinModal] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});

  const [profile, setProfile] = useState({
    hospitalName: user?.hospitalName || 'MediCore Hospital',
    registrationNumber: '',
    licenseNumber: '',
    gstNumber: '',
    phone: user?.phone || '',
    email: user?.email || '',
    emergencyPhone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    website: '',
    adminName: '',
    adminDesignation: '',
    darkMode: isDark,
    financeMpinEnabled: false,
  });

  const [mpinForm, setMpinForm] = useState({
    mpin: '',
    confirmMpin: '',
  });

  useEffect(() => {
    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  useEffect(() => {
    setProfile((prev) => ({
      ...prev,
      darkMode: isDark,
    }));
  }, [isDark]);

  const set = (key, value) => {
    let nextValue = value;
    let nextError = '';

    if (key === 'phone' || key === 'emergencyPhone') {
      const digits = value.replace(/[^0-9]/g, '');
      nextValue = digits.slice(0, 10);
      if (digits.length > 10) {
        nextError = 'Mobile number cannot exceed 10 digits';
      }
    }

    if (key === 'pincode') {
      const digits = value.replace(/[^0-9]/g, '');
      nextValue = digits.slice(0, 6);
    }

    setProfile((prev) => ({
      ...prev,
      [key]: nextValue,
    }));

    setProfileErrors((prev) => ({
      ...prev,
      [key]: nextError,
    }));
  };

  const setMpin = (key, value) => {
    const onlyNumbers = value.replace(/[^0-9]/g, '').slice(0, 4);

    setMpinForm((prev) => ({
      ...prev,
      [key]: onlyNumbers,
    }));
  };

  const loadSettings = async () => {
    try {
      setLoading(true);

      const data = await settingsApi.getSettings();

      const nextProfile = {
        hospitalName: data.hospitalName || user?.hospitalName || 'MediCore Hospital',
        registrationNumber: data.registrationNumber || '',
        licenseNumber: data.licenseNumber || '',
        gstNumber: data.gstNumber || '',
        phone: data.phone || user?.phone || '',
        email: data.email || user?.email || '',
        emergencyPhone: data.emergencyPhone || '',
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        pincode: data.pincode || '',
        website: data.website || '',
        adminName: data.adminName || '',
        adminDesignation: data.adminDesignation || '',
        darkMode: data.darkMode ?? false,
        financeMpinEnabled: data.financeMpinEnabled ?? false,
      };

      setProfile(nextProfile);
      setProfileErrors({});
      setThemeMode(nextProfile.darkMode ? 'dark' : 'light');
      updateUser({
        hospitalName: nextProfile.hospitalName,
        email: nextProfile.email,
        phone: nextProfile.phone,
        address: nextProfile.address,
        darkMode: nextProfile.darkMode,
      });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const validateProfile = () => {
    const nextErrors = {};

    if (!profile.hospitalName.trim()) {
      nextErrors.hospitalName = 'Hospital name is required';
    }

    if (!profile.phone.trim()) {
      nextErrors.phone = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(profile.phone.trim())) {
      nextErrors.phone = 'Enter valid 10 digit phone number';
    }

    if (profile.email && !/^\S+@\S+\.\S+$/.test(profile.email.trim())) {
      nextErrors.email = 'Enter valid email address';
    }

    if (profile.emergencyPhone && !/^[6-9]\d{9}$/.test(profile.emergencyPhone.trim())) {
      nextErrors.emergencyPhone = 'Enter valid emergency phone number';
    }

    if (profile.pincode && !/^\d{6}$/.test(profile.pincode.trim())) {
      nextErrors.pincode = 'Enter valid 6 digit pincode';
    }

    if (
      profile.gstNumber &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(profile.gstNumber.trim())
    ) {
      nextErrors.gstNumber = 'Enter valid GST number';
    }

    setProfileErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      Alert.alert('Error', Object.values(nextErrors)[0]);
      return false;
    }

    return true;
  };

  const persistProfile = async (nextProfile) => {
    const saved = await settingsApi.updateSettings({
      hospitalName: nextProfile.hospitalName,
      registrationNumber: nextProfile.registrationNumber,
      licenseNumber: nextProfile.licenseNumber,
      gstNumber: nextProfile.gstNumber,
      phone: nextProfile.phone,
      email: nextProfile.email,
      emergencyPhone: nextProfile.emergencyPhone,
      address: nextProfile.address,
      city: nextProfile.city,
      state: nextProfile.state,
      pincode: nextProfile.pincode,
      website: nextProfile.website,
      adminName: nextProfile.adminName,
      adminDesignation: nextProfile.adminDesignation,
      darkMode: nextProfile.darkMode,
    });

    setProfile((prev) => ({
      ...prev,
      ...saved,
    }));

    updateUser({
      hospitalName: saved.hospitalName,
      email: saved.email,
      phone: saved.phone,
      address: saved.address,
      darkMode: saved.darkMode ?? nextProfile.darkMode,
    });

    setThemeMode((saved.darkMode ?? nextProfile.darkMode) ? 'dark' : 'light');
  };

  const saveProfile = async () => {
    if (!validateProfile()) return;

    try {
      setLoading(true);
      await persistProfile(profile);
      setProfileModal(false);
      Alert.alert('Success', 'Hospital profile updated successfully');
    } catch (error) {
      Alert.alert('Error', error.message || 'Profile update failed');
    } finally {
      setLoading(false);
    }
  };

  const updateDarkMode = async (value) => {
    const nextProfile = { ...profile, darkMode: value };
    setProfile(nextProfile);
    setThemeMode(value ? 'dark' : 'light');

    try {
      await persistProfile(nextProfile);
    } catch (error) {
      setProfile((prev) => ({ ...prev, darkMode: !value }));
      setThemeMode(!value ? 'dark' : 'light');
      Alert.alert('Error', error.message || 'Dark mode update failed');
    }
  };

  const saveFinanceMpin = async () => {
    if (!/^\d{4}$/.test(mpinForm.mpin)) {
      Alert.alert('Error', 'Finance MPIN must be 4 digits');
      return;
    }

    if (mpinForm.mpin !== mpinForm.confirmMpin) {
      Alert.alert('Error', 'MPIN and Confirm MPIN do not match');
      return;
    }

    try {
      setLoading(true);

      await settingsApi.createFinanceMpin({
        mpin: mpinForm.mpin,
        confirmMpin: mpinForm.confirmMpin,
      });

      await setFinanceMpinConfiguredForAccount(accountKey, true);
      await clearFinanceUnlockForAccount(accountKey);

      setProfile((prev) => ({
        ...prev,
        financeMpinEnabled: true,
      }));

      setMpinForm({
        mpin: '',
        confirmMpin: '',
      });

      setMpinModal(false);
      Alert.alert('Success', 'Finance MPIN saved successfully');
    } catch (error) {
      Alert.alert('Error', error.message || 'MPIN save failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBackupData = async () => {
    navigation.navigate('BackupData');
  };

  const handlePrivacySecurity = async () => {
    try {
      const data = await settingsApi.getPrivacySecurity();

      Alert.alert(
        data.title || 'Privacy & Security',
        `${data.message || ''}\n\n${Array.isArray(data.items) ? data.items.join('\n') : ''}`,
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Unable to load privacy info');
    }
  };

  const handleAboutApp = async () => {
    try {
      const data = await settingsApi.getAboutApp();

      Alert.alert(
        data.appName || 'About App',
        `${data.tagline || ''}\nVersion: ${data.version || '1.0.0'}\n\n${data.support || ''}`,
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Unable to load app info');
    }
  };

  const handleLogout = () => {
    const performLogout = () => {
      setProfileModal(false);
      setMpinModal(false);
      logout();
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm('Are you sure you want to logout?')) {
        performLogout();
      }
      return;
    }

    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: performLogout },
    ]);
  };

  if (loading && !profileModal && !mpinModal) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.screenBg }]}>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.screenBg }]} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: theme.textPrimary }]}>Settings</Text>
      <TouchableOpacity onPress={() => setProfileDetailsModal(true)} activeOpacity={0.8}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.profileCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
        onPress={() => setProfileDetailsModal(true)}
      >
        <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
          <Text style={styles.avatarText}>
            {(profile.hospitalName || 'HO').slice(0, 2).toUpperCase()}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.profileName, { color: theme.textPrimary }]}>
            Welcome, {profile.hospitalName || 'Hospital'}!
          </Text>
          <Text style={[styles.profileSub, { color: theme.textSecondary }]}>
            {profile.email || user?.email || 'admin@hospital.com'}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
        <Row title="Hospital Name" value={profile.hospitalName || '-'} icon="🏥" theme={theme} />
        <Row title="Registration No." value={profile.registrationNumber || '-'} icon="🧾" theme={theme} />
        <Row title="License No." value={profile.licenseNumber || '-'} icon="📜" theme={theme} />
        <Row title="GST No." value={profile.gstNumber || '-'} icon="🏦" theme={theme} />
        <Row title="Phone Number" value={profile.phone || '-'} icon="📞" theme={theme} />
        <Row title="Email" value={profile.email || '-'} icon="✉️" theme={theme} />
        <Row title="Emergency Phone" value={profile.emergencyPhone || '-'} icon="🚨" theme={theme} />
        <Row title="Address" value={profile.address || '-'} icon="📍" theme={theme} />
        <Row title="City / State / Pincode" value={`${profile.city || '-'} / ${profile.state || '-'} / ${profile.pincode || '-'}`} icon="🌐" theme={theme} />
        <Row title="Website" value={profile.website || '-'} icon="🔗" theme={theme} />
        <Row title="Admin Name" value={profile.adminName || '-'} icon="👤" theme={theme} />
        <Row title="Admin Role" value={profile.adminDesignation || '-'} icon="💼" theme={theme} />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Preferences</Text>

      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
        <View style={styles.row}>
          <Text style={styles.icon}>🌙</Text>
          <Text style={[styles.actionText, { color: theme.textPrimary }]}>Dark Mode</Text>
          <Switch
            value={profile.darkMode}
            onValueChange={updateDarkMode}
            trackColor={{ false: '#8EA3D6', true: theme.accent }}
            thumbColor={profile.darkMode ? '#FFFFFF' : '#F4F4F4'}
          />
        </View>

        <ActionRow
          title={profile.financeMpinEnabled ? 'Change Finance MPIN' : 'Create Finance MPIN'}
          icon="🔐"
          theme={theme}
          onPress={() => setMpinModal(true)}
        />

        <Row
          title="Finance Page Security"
          value={profile.financeMpinEnabled ? 'MPIN Enabled' : 'MPIN Not Created'}
          icon="💰"
          theme={theme}
        />

        <ActionRow title="Backup Data" icon="💾" theme={theme} onPress={handleBackupData} />
        <ActionRow title="Privacy & Security" icon="🔏" theme={theme} onPress={handlePrivacySecurity} />
        <ActionRow title="About App" icon="ℹ️" theme={theme} onPress={handleAboutApp} />
      </View>

      <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: theme.danger }]} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <ProfileModal
        visible={profileModal}
        profile={profile}
        set={set}
        onCancel={() => setProfileModal(false)}
        onSave={saveProfile}
        errors={profileErrors}
        theme={theme}
      />

      <ProfileDetailsModal
        visible={profileDetailsModal}
        profile={profile}
        onClose={() => setProfileDetailsModal(false)}
        onEdit={() => {
          setProfileDetailsModal(false);
          setProfileModal(true);
        }}
        theme={theme}
      />

      <Modal visible={mpinModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              {profile.financeMpinEnabled ? 'Change Finance MPIN' : 'Create Finance MPIN'}
            </Text>

            <TextInput
              style={[styles.input, { color: theme.textPrimary, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
              placeholder="Enter 4 digit MPIN"
              value={mpinForm.mpin}
              onChangeText={(value) => setMpin('mpin', value)}
              keyboardType="numeric"
              secureTextEntry
              maxLength={4}
              placeholderTextColor={theme.textSecondary}
            />

            <TextInput
              style={[styles.input, { color: theme.textPrimary, borderColor: theme.border, backgroundColor: theme.cardAlt }]}
              placeholder="Confirm 4 digit MPIN"
              value={mpinForm.confirmMpin}
              onChangeText={(value) => setMpin('confirmMpin', value)}
              keyboardType="numeric"
              secureTextEntry
              maxLength={4}
              placeholderTextColor={theme.textSecondary}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: theme.cardAlt }]}
                onPress={() => {
                  setMpinForm({ mpin: '', confirmMpin: '' });
                  setMpinModal(false);
                }}
              >
                <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.accent }]} onPress={saveFinanceMpin}>
                <Text style={styles.saveText}>Save MPIN</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function ProfileModal({ visible, profile, set, onCancel, onSave, theme, errors }) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <ScrollView contentContainerStyle={styles.modalScroll}>
          <View style={[styles.modalBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Edit Hospital Profile</Text>

            <Field label="Hospital Name *" value={profile.hospitalName} onChangeText={(v) => set('hospitalName', v)} error={errors?.hospitalName} theme={theme} />
            <Field label="Registration Number" value={profile.registrationNumber} onChangeText={(v) => set('registrationNumber', v)} theme={theme} />
            <Field label="License Number" value={profile.licenseNumber} onChangeText={(v) => set('licenseNumber', v)} theme={theme} />
            <Field label="GST Number" value={profile.gstNumber} onChangeText={(v) => set('gstNumber', v)} error={errors?.gstNumber} theme={theme} />
            <Field label="Phone Number *" value={profile.phone} onChangeText={(v) => set('phone', v)} error={errors?.phone} keyboardType="phone-pad" maxLength={10} theme={theme} />
            <Field label="Email" value={profile.email} onChangeText={(v) => set('email', v)} error={errors?.email} keyboardType="email-address" theme={theme} />
            <Field label="Emergency Phone" value={profile.emergencyPhone} onChangeText={(v) => set('emergencyPhone', v)} error={errors?.emergencyPhone} keyboardType="phone-pad" maxLength={10} theme={theme} />
            <Field label="Address" value={profile.address} onChangeText={(v) => set('address', v)} multiline theme={theme} />
            <Field label="City" value={profile.city} onChangeText={(v) => set('city', v)} theme={theme} />
            <Field label="State" value={profile.state} onChangeText={(v) => set('state', v)} theme={theme} />
            <Field label="Pincode" value={profile.pincode} onChangeText={(v) => set('pincode', v)} error={errors?.pincode} keyboardType="numeric" maxLength={6} theme={theme} />
            <Field label="Website" value={profile.website} onChangeText={(v) => set('website', v)} theme={theme} />
            <Field label="Admin Name" value={profile.adminName} onChangeText={(v) => set('adminName', v)} theme={theme} />
            <Field label="Admin Designation" value={profile.adminDesignation} onChangeText={(v) => set('adminDesignation', v)} theme={theme} />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: theme.cardAlt }]} onPress={onCancel}>
                <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.accent }]} onPress={onSave}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function ProfileDetailsModal({ visible, profile, onClose, onEdit, theme }) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <ScrollView contentContainerStyle={styles.modalScroll}>
          <View style={[styles.modalBox, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Personal Details</Text>
            <Text style={[styles.modalHint, { color: theme.textSecondary }]}>
              Review your hospital profile details here. Preferences stay on the main screen.
            </Text>

            <Row title="Hospital Name" value={profile.hospitalName || '-'} icon="🏥" theme={theme} />
            <Row title="Registration No." value={profile.registrationNumber || '-'} icon="🧾" theme={theme} />
            <Row title="License No." value={profile.licenseNumber || '-'} icon="📜" theme={theme} />
            <Row title="GST No." value={profile.gstNumber || '-'} icon="🏦" theme={theme} />
            <Row title="Phone Number" value={profile.phone || '-'} icon="📞" theme={theme} />
            <Row title="Email" value={profile.email || '-'} icon="✉️" theme={theme} />
            <Row title="Emergency Phone" value={profile.emergencyPhone || '-'} icon="🚨" theme={theme} />
            <Row title="Address" value={profile.address || '-'} icon="📍" theme={theme} />
            <Row title="City / State / Pincode" value={`${profile.city || '-'} / ${profile.state || '-'} / ${profile.pincode || '-'}`} icon="🌐" theme={theme} />
            <Row title="Website" value={profile.website || '-'} icon="🔗" theme={theme} />
            <Row title="Admin Name" value={profile.adminName || '-'} icon="👤" theme={theme} />
            <Row title="Admin Role" value={profile.adminDesignation || '-'} icon="💼" theme={theme} />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: theme.cardAlt }]} onPress={onClose}>
                <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Close</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.accent }]} onPress={onEdit}>
                <Text style={styles.saveText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function Field({ label, value, onChangeText, keyboardType = 'default', multiline = false, error, maxLength, theme }) {
  return (
    <View>
      <Text style={[styles.inputLabel, { color: theme.textPrimary }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            color: theme.textPrimary,
            borderColor: theme.border,
            backgroundColor: theme.cardAlt,
          },
          error && styles.errorInput,
          multiline && { height: 80, textAlignVertical: 'top' },
        ]}
        placeholder={label}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        maxLength={maxLength}
        placeholderTextColor={theme.textSecondary}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function Row({ title, value, icon, theme }) {
  return (
    <View style={styles.row}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: theme.textSecondary }]}>{title}</Text>
        <Text style={[styles.rowValue, { color: theme.textPrimary }]}>{value}</Text>
      </View>
    </View>
  );
}

function ActionRow({ title, icon, onPress, theme }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.actionText, { color: theme.textPrimary }]}>{title}</Text>
      <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '800',
  },
  profileSub: {
    fontSize: 12,
    marginTop: 2,
  },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  editText: {
    fontWeight: '800',
  },
  card: {
    borderRadius: 14,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(125,125,125,0.15)',
  },
  icon: {
    fontSize: 22,
    width: 38,
  },
  rowTitle: {
    fontSize: 12,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  arrow: {
    fontSize: 24,
  },
  logoutBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  modalBox: {
    padding: 20,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 16,
  },
  modalHint: {
    fontSize: 12,
    marginTop: -8,
    marginBottom: 12,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
  },
  errorInput: {
    borderColor: '#E74C3C',
    borderWidth: 1.5,
  },
  errorText: {
    color: '#E74C3C',
    fontSize: 11,
    fontWeight: '700',
    marginTop: -6,
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelText: {
    fontWeight: '800',
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveText: {
    color: '#fff',
    fontWeight: '900',
  },
});
