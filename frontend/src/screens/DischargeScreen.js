import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Colors, Shadows } from '../theme';
import { Card, SectionHeader, StatusBadge, showToast } from '../components/shared';
import { admissionApi, patientApi } from '../services/api';

const EMPTY_FORM = {
  admissionId: '',
  dischargeReason: '',
  dischargeSummary: '',
  dischargeNotes: '',
  dischargedBy: '',
  totalAmount: '',
  stayDays: '',
};

export default function DischargeScreen({ route, navigation }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [activeAdmissions, setActiveAdmissions] = useState([]);
  const [dischargedAdmissions, setDischargedAdmissions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [patientQuery, setPatientQuery] = useState('');
  const [searchingPatient, setSearchingPatient] = useState(false);
  const [searchedPatient, setSearchedPatient] = useState(null);
  const [patientSearchMessage, setPatientSearchMessage] = useState('');

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const selectedAdmission = useMemo(
    () => activeAdmissions.find((item) => String(item.id) === String(form.admissionId)),
    [activeAdmissions, form.admissionId]
  );

  const loadData = async () => {
    try {
      const [active, discharged] = await Promise.all([
        admissionApi.getActive(),
        admissionApi.getDischarged(),
      ]);
      setActiveAdmissions(Array.isArray(active) ? active : []);
      setDischargedAdmissions(Array.isArray(discharged) ? discharged : []);
    } catch (error) {
      showToast(error.message || 'Failed to load discharge data', 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const admissionId = route?.params?.admissionId;
    const patientId = route?.params?.patientId;
    const patientName = route?.params?.patientName;

    if (admissionId) {
      setField('admissionId', String(admissionId));
    }

    if (patientName) {
      setField('dischargeSummary', `Discharge summary for ${patientName}`);
    }

    if (patientId && !admissionId) {
      admissionApi.getActiveByPatient(patientId)
        .then((admission) => {
          if (admission?.id) {
            setField('admissionId', String(admission.id));
          }
        })
        .catch((error) => {
          showToast(error.message || 'Active admission not found for patient', 'error');
        });
    }
  }, [route?.params?.admissionId, route?.params?.patientId, route?.params?.patientName]);

  const searchPatient = async () => {
    const query = patientQuery.trim();

    if (!query) {
      showToast('Enter patient name, ID, or patient code.', 'error');
      return;
    }

    try {
      setSearchingPatient(true);
      setPatientSearchMessage('');

      const patient = await patientApi.lookup(query);
      setSearchedPatient(patient);
      setPatientSearchMessage('Patient found. Loading active admission...');

      try {
        const admission = await admissionApi.getActiveByPatient(patient.id);
        if (admission?.id) {
          setField('admissionId', String(admission.id));
          setPatientSearchMessage('Patient found with active admission.');
        } else {
          setPatientSearchMessage('Patient found, but no active admission was found.');
        }
      } catch (admissionError) {
        setPatientSearchMessage('Patient found, but no active admission was found.');
      }
    } catch (error) {
      setSearchedPatient(null);
      setPatientSearchMessage(error.message || 'Patient not found.');
      showToast(error.message || 'Patient not found.', 'error');
    } finally {
      setSearchingPatient(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const validate = () => {
    if (!form.admissionId.trim()) return 'Please select an admission record.';
    if (!form.totalAmount.trim() || Number(form.totalAmount) <= 0) return 'Total amount must be greater than zero.';
    return '';
  };

  const discharge = async () => {
    const validation = validate();
    if (validation) {
      showToast(validation, 'error');
      return;
    }

    try {
      setSubmitting(true);
      await admissionApi.discharge(form.admissionId, {
        dischargeReason: form.dischargeReason,
        dischargeSummary: form.dischargeSummary,
        dischargeNotes: form.dischargeNotes,
        dischargedBy: form.dischargedBy,
        totalAmount: form.totalAmount,
        stayDays: form.stayDays ? Number(form.stayDays) : null,
      });
      showToast('Patient discharged successfully');
      setForm(EMPTY_FORM);
      await loadData();
    } catch (error) {
      showToast(error.message || 'Discharge failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.screenHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
          activeOpacity={0.85}
        >
          <Text style={styles.backButtonText}>{"<"}</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.screenTitle}>Discharge Desk</Text>
          <Text style={styles.screenSubtitle}>
            Manage patient discharge and final billing
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Discharge Desk</Text>
        <Text style={styles.heroSub}>Track patient stay, operation details, and total amount on discharge</Text>
      </View>

      <View style={styles.statsRow}>
        <Stat label="Active" value={activeAdmissions.length} color={Colors.primary} />
        <Stat label="Discharged" value={dischargedAdmissions.length} color={Colors.success} />
      </View>

      <Card style={styles.card}>
        <SectionHeader title="Find Patient" />
        <Field
          label="Search by Name / ID / Code"
          value={patientQuery}
          onChangeText={setPatientQuery}
          placeholder="Patient name or ID"
        />

        <TouchableOpacity
          style={[styles.saveBtn, styles.searchBtn, searchingPatient && { opacity: 0.7 }]}
          onPress={searchPatient}
          disabled={searchingPatient}
        >
          <Text style={styles.saveText}>{searchingPatient ? 'Searching...' : 'Search Patient'}</Text>
        </TouchableOpacity>

        {searchedPatient && (
          <View style={styles.selectedBox}>
            <Text style={styles.selectedTitle}>
              {searchedPatient.name || [searchedPatient.firstName, searchedPatient.lastName].filter(Boolean).join(' ') || 'Patient'}
            </Text>
            <Text style={styles.selectedMeta}>
              ID: {searchedPatient.id} {searchedPatient.patientCode ? `• ${searchedPatient.patientCode}` : ''}
            </Text>
            <Text style={styles.selectedMeta}>
              Mobile: {searchedPatient.mobile || 'N/A'} • Status: {searchedPatient.status || 'Active'}
            </Text>
            <Text style={styles.selectedMeta}>
              Department: {searchedPatient.dept || searchedPatient.department || 'General'}
            </Text>
          </View>
        )}

        {!!patientSearchMessage && <Text style={styles.searchMessage}>{patientSearchMessage}</Text>}
      </Card>

      <Card style={styles.card}>
        <SectionHeader title="Discharge Patient" />

        <Field
          label="Admission ID *"
          value={form.admissionId}
          onChangeText={(v) => setField('admissionId', v)}
          placeholder="Select admission ID"
          keyboardType="numeric"
        />

        {selectedAdmission && (
          <View style={styles.selectedBox}>
            <Text style={styles.selectedTitle}>{selectedAdmission.patientName}</Text>
            <Text style={styles.selectedMeta}>
              {selectedAdmission.department} • {selectedAdmission.operationType || 'No operation'}
            </Text>
            <Text style={styles.selectedMeta}>
              Admitted at: {selectedAdmission.admittedAt || 'N/A'}
            </Text>
            <Text style={styles.selectedMeta}>
              Doctor: {selectedAdmission.doctorName || 'N/A'}
            </Text>
            <Text style={styles.selectedMeta}>
              Ward: {selectedAdmission.wardName || 'N/A'} • Bed: {selectedAdmission.bedNumber || 'N/A'}
            </Text>
          </View>
        )}

        <Field label="Discharge Reason" value={form.dischargeReason} onChangeText={(v) => setField('dischargeReason', v)} placeholder="Recovered / Requested / Referral" />
        <Field label="Discharge Summary" value={form.dischargeSummary} onChangeText={(v) => setField('dischargeSummary', v)} placeholder="Summary of treatment and condition" multiline />
        <Field label="Discharge Notes" value={form.dischargeNotes} onChangeText={(v) => setField('dischargeNotes', v)} placeholder="Doctor remarks or follow up note" multiline />
        <Field label="Discharged By" value={form.dischargedBy} onChangeText={(v) => setField('dischargedBy', v)} placeholder="Doctor / Nurse name" />
        <Field label="Stay Days" value={form.stayDays} onChangeText={(v) => setField('stayDays', v)} placeholder="Optional" keyboardType="numeric" />
        <Field label="Total Amount *" value={form.totalAmount} onChangeText={(v) => setField('totalAmount', v)} placeholder="Final bill amount" keyboardType="numeric" />

        <TouchableOpacity
          style={[styles.saveBtn, submitting && { opacity: 0.7 }]}
          onPress={discharge}
          disabled={submitting}
        >
          <Text style={styles.saveText}>{submitting ? 'Saving...' : 'Discharge Patient'}</Text>
        </TouchableOpacity>
      </Card>

      <SectionHeader title="Active Admissions" />
      <Card>
        {activeAdmissions.length === 0 ? (
          <Text style={styles.emptyText}>No active admissions found</Text>
        ) : (
          activeAdmissions.slice(0, 8).map((item) => (
            <View key={String(item.id)} style={styles.listItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.patientName}</Text>
                <Text style={styles.meta}>
                  #{item.id} • {item.department} • {item.operationType || 'No operation'}
                </Text>
                <Text style={styles.meta}>
                  Stay: {item.stayDays || 'N/A'} days • Amount: {item.totalAmount || 'N/A'}
                </Text>
              </View>
              <StatusBadge status={item.status || 'Admitted'} />
            </View>
          ))
        )}
      </Card>

      <SectionHeader title="Discharged Patients" />
      <Card>
        {dischargedAdmissions.length === 0 ? (
          <Text style={styles.emptyText}>No discharged patients found</Text>
        ) : (
          dischargedAdmissions.slice(0, 8).map((item) => (
            <View key={String(item.id)} style={styles.listItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.patientName}</Text>
                <Text style={styles.meta}>
                  #{item.id} • {item.dischargeReason || 'Recovered'}
                </Text>
                <Text style={styles.meta}>
                  {item.stayDays || 0} days • {item.totalAmount || '0'}
                </Text>
                <Text style={styles.meta}>
                  {item.operationType || 'No operation'} • {item.dischargedBy || 'Hospital Team'}
                </Text>
              </View>
              <StatusBadge status={item.status || 'Discharged'} />
            </View>
          ))
        )}
      </Card>
    </ScrollView>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#90A4AE" {...props} />
    </View>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={[styles.stat, { borderLeftColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  screenHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.card,
  },
  backButtonText: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginTop: -1,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  screenSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  hero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    ...Shadows.card,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.75)',
    marginTop: 4,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    borderLeftWidth: 4,
    ...Shadows.card,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  card: {
    padding: 16,
    marginBottom: 8,
  },
  searchBtn: {
    marginTop: 6,
    backgroundColor: Colors.cyanDark,
  },
  field: {
    marginBottom: 12,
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
  selectedBox: {
    backgroundColor: '#EEF3FF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectedTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  selectedMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  searchMessage: {
    marginTop: 10,
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  saveText: {
    color: '#fff',
    fontWeight: '800',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    paddingVertical: 12,
    fontWeight: '600',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
