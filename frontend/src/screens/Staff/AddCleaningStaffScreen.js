import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Shadows } from '../../theme';
import { showToast } from '../../components/shared';
import { cleaningApi } from '../../services/api';

const MOBILE_MAX_LENGTH = 10;
const normalizeMobile = (value) => value.replace(/\D/g, '').slice(0, MOBILE_MAX_LENGTH);
const isValidMobile = (value) => /^\d{10}$/.test(value);

const FIELDS = [
  { key: 'name', label: 'Staff Name *' },
  { key: 'employeeId', label: 'Employee ID *', maxLength: 5 },
  { key: 'mobile', label: 'Mobile Number *', keyboardType: 'phone-pad' },
  { key: 'email', label: 'Email', keyboardType: 'email-address' },
  { key: 'shift', label: 'Shift *', placeholder: 'Morning / Evening / Night' },
  { key: 'assignedArea', label: 'Assigned Area *', placeholder: 'Ward / ICU / OPD / Lobby' },
  { key: 'supervisorName', label: 'Supervisor Name *' },
  { key: 'startTime', label: 'Start Time *', placeholder: '06:00 AM' },
  { key: 'endTime', label: 'End Time *', placeholder: '02:00 PM' },
  { key: 'address', label: 'Address *', multiline: true },
];

export default function AddCleaningStaffScreen({ navigation, route }) {
  const cleaning = route?.params?.cleaning || route?.params?.staff || route?.params?.initialData || null;
  const cleaningId = cleaning?.id || route?.params?.id || null;
  const isEditMode = Boolean(cleaningId || route?.params?.mode === "edit");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    employeeId: '',
    mobile: '',
    email: '',
    shift: '',
    assignedArea: '',
    supervisorName: '',
    startTime: '',
    endTime: '',
    address: '',
    status: 'Active',
  });

  useEffect(() => {
    if (!cleaning) return;

    setForm({
      name: cleaning.name || '',
      employeeId: cleaning.employeeId || '',
      mobile: cleaning.mobile || '',
      email: cleaning.email || '',
      shift: cleaning.shift || '',
      assignedArea: cleaning.assignedArea || '',
      supervisorName: cleaning.supervisorName || '',
      startTime: cleaning.startTime || '',
      endTime: cleaning.endTime || '',
      address: cleaning.address || '',
      status: cleaning.status || 'Active',
    });
  }, [cleaning]);

  const set = (key, value) => {
    const nextValue = key === 'mobile' ? normalizeMobile(value) : value;
    setForm((prev) => ({ ...prev, [key]: nextValue }));
  };

  const validate = () =>
    form.name &&
    form.employeeId &&
    form.mobile &&
    form.shift &&
    form.assignedArea &&
    form.supervisorName &&
    form.startTime &&
    form.endTime &&
    form.address;

  const save = async () => {
    if (!validate()) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    if (!isValidMobile(form.mobile)) {
      showToast('Mobile number must be exactly 10 digits', 'error');
      return;
    }

    try {
      setSaving(true);
      if (isEditMode) {
        await cleaningApi.update(cleaningId, form);
      } else {
        await cleaningApi.create(form);
      }

      showToast(isEditMode ? 'Cleaning staff updated successfully' : 'Cleaning staff added successfully');
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('Staff', { refreshToken: Date.now() });
      }
    } catch (error) {
      showToast(error.message || 'Cleaning staff save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Staff')} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{isEditMode ? 'Edit Cleaning Staff' : 'Add Cleaning Staff'}</Text>
          <Text style={styles.subtitle}>
            {isEditMode ? 'Update cleaning staff profile and assigned area' : 'Create cleaning staff profile and assigned area'}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        {FIELDS.map((field) => (
          <View key={field.key} style={styles.field}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={[styles.input, field.multiline && styles.multiline]}
              placeholder={field.placeholder || field.label}
              placeholderTextColor="#90A4AE"
              value={form[field.key]}
              onChangeText={(value) =>
                set(
                  field.key,
                  field.key === "mobile" || !field.maxLength
                    ? value
                    : String(value || "").slice(0, field.maxLength),
                )
              }
              keyboardType={field.keyboardType || 'default'}
              maxLength={
                field.key === 'mobile'
                  ? MOBILE_MAX_LENGTH
                  : field.maxLength
              }
              multiline={field.multiline}
            />
          </View>
        ))}

        <TouchableOpacity
          style={[styles.button, saving && styles.disabledButton]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.buttonText}>{saving ? 'Saving...' : isEditMode ? 'Update Cleaning Staff' : 'Save Cleaning Staff'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  content: {
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    marginRight: 12,
    ...Shadows.card,
  },
  backText: {
    fontSize: 24,
    color: Colors.textPrimary,
    marginTop: -2,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    ...Shadows.card,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: '#F8FAFF',
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
});
