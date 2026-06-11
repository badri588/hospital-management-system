import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Modal,
} from 'react-native';
import { Colors, Shadows } from '../../theme';
import {
  Card,
  EmptyState,
  SectionHeader,
  StatCard,
  StatusBadge,
  showToast,
} from '../../components/shared';
import { usePatientDirectory } from '../../hooks/usePatientDirectory';
import { admissionApi, patientApi } from '../../services/api';

function formatDate(value) {
  if (!value) return 'Recently added';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function PatientsScreen({ navigation, route }) {
  const { patients, loading, error, refresh } = usePatientDirectory();
  const [query, setQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeAdmission, setActiveAdmission] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pendingPatientKey, setPendingPatientKey] = useState(null);

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
  }, [error]);

  const filteredPatients = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return patients;

    return patients.filter((patient) => {
      const haystack = [
        patient.name,
        patient.patientCode,
        patient.firstName,
        patient.lastName,
        patient.dept,
        patient.status,
        patient.mobile,
        patient.gender,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [patients, query]);

  const admittedCount = patients.filter((patient) =>
    String(patient.status || '').toLowerCase() === 'admitted'
  ).length;

  const activeCount = patients.filter((patient) =>
    !['discharged', 'inactive'].includes(String(patient.status || '').toLowerCase())
  ).length;

  useEffect(() => {
    const patientId = route?.params?.patientId;
    const patientCode = route?.params?.patientCode;

    if (patientId || patientCode) {
      setPendingPatientKey(patientCode || patientId);
    }
  }, [route?.params?.patientId, route?.params?.patientCode]);

  useEffect(() => {
    if (!pendingPatientKey || selectedPatient) return;

    const matched = patients.find((patient) =>
      String(patient.id) === String(pendingPatientKey) ||
      String(patient.patientCode || '') === String(pendingPatientKey)
    );

    if (matched) {
      openPatient(matched);
      setPendingPatientKey(null);
      navigation.setParams({ patientId: undefined, patientCode: undefined });
    }
  }, [patients, pendingPatientKey, selectedPatient]);

  const openPatient = async (patient) => {
    try {
      setDetailLoading(true);
      const details = await patientApi.getById(patient.id);
      setSelectedPatient(details);
      setActiveAdmission(null);

      try {
        const admission = await admissionApi.getActiveByPatient(patient.id);
        setActiveAdmission(admission || null);
      } catch (admissionError) {
        setActiveAdmission(null);
      }
    } catch (err) {
      showToast(err.message || 'Could not load patient details', 'error');
      setSelectedPatient(patient);
      setActiveAdmission(null);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Patients</Text>
        <Text style={styles.heroSubtitle}>
          Live patient records from your backend
        </Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddPatient')}
          activeOpacity={0.85}
        >
          <Text style={styles.addButtonText}>+ Add Patient</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          label="Total Patients"
          value={String(patients.length)}
          sub="Loaded from backend"
          icon="🏥"
          color={Colors.primary}
        />
        <StatCard
          label="Active"
          value={String(activeCount)}
          sub="Current records"
          icon="🧑‍⚕️"
          color={Colors.teal}
        />
      </View>

      <View style={[styles.statsRow, { marginTop: 8 }]}>
        <StatCard
          label="Admitted"
          value={String(admittedCount)}
          sub="In care"
          icon="🛏️"
          color={Colors.warning}
        />
        <StatCard
          label="Showing"
          value={String(filteredPatients.length)}
          sub="Search results"
          icon="🔎"
          color={Colors.cyan}
        />
      </View>

      <SectionHeader title="Search Patients" />
      <View style={styles.searchBox}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name, PAT-0003, department, status, or mobile"
          placeholderTextColor="#8A97A8"
          style={styles.searchInput}
        />
      </View>

      <SectionHeader title="Patient Directory" action="Refresh" onAction={refresh} />

      {filteredPatients.length === 0 ? (
        <Card>
          <EmptyState
            icon="🫥"
            message={query ? 'No patients match your search' : 'No patients found'}
          />
        </Card>
      ) : (
        filteredPatients.map((patient) => {
          const fullName =
            patient.name ||
            [patient.firstName, patient.lastName].filter(Boolean).join(' ').trim() ||
            'Unnamed Patient';

          return (
            <Card key={String(patient.id)} style={styles.patientCard}>
              <View style={styles.patientTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.patientName} numberOfLines={1}>
                    {fullName}
                  </Text>
                  <Text style={styles.patientMeta}>
                    ID: {patient.id} {patient.dept ? `• ${patient.dept}` : ''}
                  </Text>
                </View>
                <StatusBadge status={patient.status || 'Active'} />
              </View>

              <View style={styles.metaGrid}>
                <MetaItem label="Age" value={patient.age || 'N/A'} />
                <MetaItem label="Gender" value={patient.gender || 'N/A'} />
                <MetaItem label="Blood Group" value={patient.bloodGroup || 'N/A'} />
                <MetaItem label="Mobile" value={patient.mobile || 'N/A'} />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.createdAt}>
                  Added: {formatDate(patient.createdAt)}
                </Text>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => openPatient(patient)}
                >
                  <Text style={styles.viewButtonText}>View</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })
      )}

      <Modal
        visible={!!selectedPatient}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPatient(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedPatient && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>
                    {selectedPatient.name || [selectedPatient.firstName, selectedPatient.lastName].filter(Boolean).join(' ') || 'Patient Details'}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedPatient(null)}>
                    <Text style={styles.closeText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {detailLoading ? (
                  <Text style={styles.loadingText}>Loading patient details...</Text>
                ) : (
                  <>
                    <Text style={styles.codeText}>
                      {selectedPatient.patientCode || `PAT-${String(selectedPatient.id).padStart(4, '0')}`}
                    </Text>
                    <DetailRow label="ID" value={String(selectedPatient.id)} />
                    <DetailRow label="Gender" value={selectedPatient.gender || 'N/A'} />
                    <DetailRow label="Age" value={selectedPatient.age || 'N/A'} />
                    <DetailRow label="Blood Group" value={selectedPatient.bloodGroup || 'N/A'} />
                    <DetailRow label="Mobile" value={selectedPatient.mobile || 'N/A'} />
                    <DetailRow label="Email" value={selectedPatient.email || 'N/A'} />
                    <DetailRow label="Department" value={selectedPatient.dept || 'General'} />
                    <DetailRow label="Status" value={selectedPatient.status || 'Active'} />
                    <DetailRow label="Emergency" value={`${selectedPatient.emergencyName || 'N/A'}${selectedPatient.emergencyPhone ? ` (${selectedPatient.emergencyPhone})` : ''}`} />
                    <DetailRow label="Insurance" value={selectedPatient.insuranceProvider || 'N/A'} />
                    <DetailRow label="Policy No." value={selectedPatient.policyNumber || 'N/A'} />
                    <DetailRow label="Allergies" value={selectedPatient.allergies || 'N/A'} />
                    <DetailRow label="Diseases" value={selectedPatient.diseases || 'N/A'} />
                    <DetailRow label="Medications" value={selectedPatient.medications || 'N/A'} />
                    <DetailRow label="Address" value={selectedPatient.address || 'N/A'} />

                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={[
                          styles.dischargeButton,
                          !activeAdmission && styles.disabledActionButton,
                        ]}
                        onPress={() =>
                          activeAdmission &&
                          navigation.navigate('Discharge', {
                            patientId: selectedPatient.id,
                            patientName:
                              selectedPatient.name ||
                              [selectedPatient.firstName, selectedPatient.lastName]
                                .filter(Boolean)
                                .join(' ')
                                .trim() ||
                              'Patient',
                            admissionId: activeAdmission.id,
                          })
                        }
                        disabled={!activeAdmission}
                      >
                        <Text style={styles.dischargeButtonText}>
                          {activeAdmission ? 'Discharge Patient' : 'No Active Admission'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function MetaItem({ label, value }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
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
    fontSize: 26,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.72)',
    marginTop: 4,
    fontSize: 13,
  },
  addButton: {
    marginTop: 14,
    alignSelf: 'flex-start',
    backgroundColor: Colors.cyan,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
  },
  searchBox: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    marginBottom: 6,
    ...Shadows.card,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.textPrimary,
    backgroundColor: '#F8FAFF',
    fontSize: 14,
  },
  patientCard: {
    padding: 14,
  },
  patientTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  patientMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metaItem: {
    width: '48%',
    backgroundColor: '#F8FAFF',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metaLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  metaValue: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  actionRow: {
    marginTop: 18,
  },
  dischargeButton: {
    backgroundColor: Colors.danger,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabledActionButton: {
    opacity: 0.6,
  },
  dischargeButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  footerRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  createdAt: {
    fontSize: 11,
    color: Colors.textSecondary,
    flex: 1,
  },
  viewButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  viewButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    flex: 1,
    paddingRight: 10,
  },
  closeText: {
    fontSize: 18,
    color: Colors.textSecondary,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    paddingVertical: 10,
  },
  codeText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  detailLabel: {
    width: 110,
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
});
