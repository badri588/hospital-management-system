import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors, Shadows } from '../../theme';
import { Card, showToast } from '../../components/shared';
import { financeApi, labApi, patientApi } from '../../services/api';
import { usePatientDirectory } from '../../hooks/usePatientDirectory';

export default function LabTestsScreen({ navigation, route }) {
  const { patients } = usePatientDirectory();
  const [catalog, setCatalog] = useState([]);
  const [selected, setSelected] = useState([]);
  const [patientId, setPatientId] = useState('');
  const [patient, setPatient] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [priority, setPriority] = useState('Routine');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const totalAmount = useMemo(() => {
    return selected.reduce((sum, test) => sum + Number(test.price || 0), 0);
  }, [selected]);

  const patientLookupMatches = useMemo(() => {
    const term = patientId.trim().toLowerCase();
    if (!term) return [];

    return patients
      .filter((item) => {
        const fullName =
          item?.name ||
          [item?.firstName, item?.lastName].filter(Boolean).join(' ').trim();
        const code = String(item?.patientCode || '').toLowerCase();
        const mobile = String(item?.mobile || '').toLowerCase();
        const id = String(item?.id || '').toLowerCase();

        return [fullName, code, mobile, id].some((value) => value.includes(term));
      })
      .slice(0, 5);
  }, [patientId, patients]);

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    if (!route?.params?.paymentDone) {
      return;
    }

    navigation.setParams({ paymentDone: undefined });

    const run = async () => {
      await submitTests(false);
      navigation.navigate('LabReports', {
        patientId: patient?.patientCode || patient?.id || patientId,
        refreshToken: Date.now(),
      });
    };

    run();
  }, [route?.params?.paymentDone, patient, patientId, navigation]);

  const loadCatalog = async () => {
    try {
      const data = await labApi.getCatalog();
      setCatalog(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast(error.message || 'Failed to load lab tests', 'error');
    }
  };

  const searchPatient = async () => {
    if (!patientId.trim()) {
      showToast('Enter patient ID or patient code', 'error');
      return;
    }

    try {
      setLoading(true);

      const found = patientLookupMatches[0];
      if (!found) {
        throw new Error('Patient not found');
      }

      const data = await patientApi.getById(found.id);
      setPatient(data);
      showToast('Patient found');
    } catch (error) {
      showToast(error.message || 'Patient not found', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggle = (test) => {
    setSelected((prev) => {
      const exists = prev.some((item) => item.id === test.id);
      return exists
        ? prev.filter((item) => item.id !== test.id)
        : [...prev, test];
    });
  };

  const submitTests = async (goBack = true) => {
    if (!patient?.id) {
      showToast('Search and select patient first', 'error');
      return;
    }

    if (selected.length === 0) {
      showToast('Select at least one test', 'error');
      return;
    }

    try {
      setSaving(true);

      for (const test of selected) {
        await labApi.orderTest({
          patientId: patient.id,
          testName: test.testName,
          category: test.category,
          price: test.price,
          normalRange: test.normalRange,
          sampleType: test.sampleType,
          priority,
        });
      }

      showToast(`${selected.length} test(s) ordered successfully`);
      if (goBack) {
        navigation.goBack();
      }
    } catch (error) {
      showToast(error.message || 'Failed to order tests', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleOrder = async () => {
    if (!patient?.id) {
      showToast('Search and select patient first', 'error');
      return;
    }

    if (selected.length === 0) {
      showToast('Select at least one test', 'error');
      return;
    }

    if (paymentMethod === 'Online') {
      navigation.navigate('RazorpayPayment', {
        patientId: patient.id,
        patientName:
          patient.name ||
          [patient.firstName, patient.lastName].filter(Boolean).join(' ').trim(),
        mobile: patient.mobile || '',
        email: patient.email || '',
        amount: totalAmount,
        purpose: 'Lab Tests',
        paymentMode: 'Online',
        incomeSource: 'Lab / Diagnostics',
        successRoute: 'LabTests',
        successParams: {
          paymentDone: true,
        },
      });
      return;
    }

    try {
      setSaving(true);
      await financeApi.createBill({
        patientId: patient.id,
        patient:
          patient.name ||
          [patient.firstName, patient.lastName].filter(Boolean).join(' ').trim(),
        services: 'Lab Tests',
        amount: totalAmount,
        mode: 'Cash',
        status: 'Paid',
        incomeSource: 'Lab / Diagnostics',
      });
      await submitTests();
    } catch (error) {
      showToast(error.message || 'Payment or order failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Order Lab Tests</Text>
          <Text style={styles.subtitle}>
            Search patient by ID, code, or name and select tests
          </Text>
        </View>
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Search Patient</Text>

        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Enter Patient ID, PAT-0003, or name"
            placeholderTextColor="#90A4AE"
            value={patientId}
            onChangeText={setPatientId}
            keyboardType="default"
          />

          <TouchableOpacity
            style={styles.searchBtn}
            onPress={searchPatient}
            disabled={loading}
          >
            <Text style={styles.searchBtnText}>{loading ? '...' : 'Search'}</Text>
          </TouchableOpacity>
        </View>

        {patientLookupMatches.length > 0 && !patient && (
          <View style={styles.matchBox}>
            <Text style={styles.matchTitle}>Matching patients</Text>
            {patientLookupMatches.map((match) => {
              const displayName =
                match.name ||
                [match.firstName, match.lastName].filter(Boolean).join(' ').trim() ||
                'Unnamed Patient';

              return (
                <Text key={String(match.id)} style={styles.matchItem}>
                  {match.patientCode || `PAT-${String(match.id).padStart(4, '0')}`} | {displayName}
                </Text>
              );
            })}
          </View>
        )}

        {patient && (
          <View style={styles.patientBox}>
            <Text style={styles.patientName}>{patient.name}</Text>
            <Text style={styles.patientMeta}>
              Patient ID: {patient.patientCode || `PAT-${String(patient.id).padStart(4, '0')}`}
            </Text>
            <Text style={styles.patientMeta}>Mobile: {patient.mobile || 'N/A'}</Text>
            <Text style={styles.patientMeta}>
              Age: {patient.age || 'N/A'} • Gender: {patient.gender || 'N/A'}
            </Text>
            <Text style={styles.patientMeta}>Blood Group: {patient.bloodGroup || 'N/A'}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Priority</Text>

        <View style={styles.priorityRow}>
          {['Routine', 'STAT'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.priorityBtn,
                priority === item && styles.priorityActive,
              ]}
              onPress={() => setPriority(item)}
            >
              <Text
                style={[
                  styles.priorityText,
                  priority === item && styles.priorityTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Select Tests</Text>

        {catalog.length === 0 ? (
          <Text style={styles.emptyText}>No lab tests available</Text>
        ) : (
          catalog.map((test) => {
            const active = selected.some((item) => item.id === test.id);

            return (
              <TouchableOpacity
                key={test.id}
                style={styles.row}
                onPress={() => toggle(test)}
              >
                <Text style={[styles.check, active && styles.active]}>
                  {active ? '✓' : ''}
                </Text>

                <View style={{ flex: 1 }}>
                  <Text style={styles.text}>{test.testName}</Text>
                  <Text style={styles.meta}>
                    {test.category || 'General'} • ₹{test.price || 0} • {test.sampleType || 'Sample'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <Text style={styles.total}>Selected: {selected.length}</Text>

        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.priorityRow}>
          {['Cash', 'Online'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.priorityBtn,
                paymentMethod === item && styles.priorityActive,
              ]}
              onPress={() => setPaymentMethod(item)}
            >
              <Text
                style={[
                  styles.priorityText,
                  paymentMethod === item && styles.priorityTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.button, saving && { opacity: 0.6 }]}
          onPress={handleOrder}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving
              ? 'Processing...'
              : paymentMethod === 'Online'
                ? 'Pay with Razorpay'
                : 'Order Tests'}
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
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
  backText: { fontSize: 24, color: Colors.textPrimary, marginTop: -2 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  subtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  card: { padding: 16 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 10,
    marginTop: 6,
  },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.textPrimary,
    backgroundColor: '#F8FAFF',
  },
  searchBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  searchBtnText: { color: '#fff', fontWeight: '800' },
  matchBox: {
    backgroundColor: '#EEF5FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  matchTitle: {
    color: Colors.textPrimary,
    fontWeight: '800',
    marginBottom: 6,
  },
  matchItem: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  patientBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  patientName: {
    color: Colors.textPrimary,
    fontWeight: '900',
    fontSize: 15,
    marginBottom: 4,
  },
  patientMeta: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 12,
    marginTop: 2,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  priorityBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  priorityActive: {
    backgroundColor: Colors.teal,
    borderColor: Colors.teal,
  },
  priorityText: {
    color: Colors.textSecondary,
    fontWeight: '800',
  },
  priorityTextActive: {
    color: '#fff',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  check: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    textAlign: 'center',
    lineHeight: 22,
    color: '#fff',
    marginRight: 12,
  },
  active: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  text: {
    color: Colors.textPrimary,
    fontWeight: '800',
    fontSize: 14,
  },
  meta: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  total: {
    marginTop: 12,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  button: {
    marginTop: 16,
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
});
