import React, { useEffect, useState } from 'react';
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
import { bloodBankApi } from '../services/api';

const EMPTY_DONATION = {
  bloodGroup: '',
  donorName: '',
  donorAge: '',
  mobileNumber: '',
  units: '1',
  notes: '',
};

const EMPTY_EXCHANGE = {
  bloodGroup: '',
  patientName: '',
  exchangeBloodGroup: '',
  units: '1',
  notes: '',
};

const EMPTY_REQUEST = {
  patientName: '',
  patientAge: '',
  bloodGroup: '',
  requiredBloodGroup: '',
  units: '1',
  notes: '',
};

export default function BloodBankScreen({ navigation }) {
  const [stocks, setStocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalGroups: 0,
    totalUnits: 0,
    donationCount: 0,
    exchangeCount: 0,
    activeDonors: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [submittingDonation, setSubmittingDonation] = useState(false);
  const [submittingExchange, setSubmittingExchange] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [donationForm, setDonationForm] = useState(EMPTY_DONATION);
  const [exchangeForm, setExchangeForm] = useState(EMPTY_EXCHANGE);
  const [requestForm, setRequestForm] = useState(EMPTY_REQUEST);

  const setDonationField = (key, value) => setDonationForm((prev) => ({ ...prev, [key]: value }));
  const setExchangeField = (key, value) => setExchangeForm((prev) => ({ ...prev, [key]: value }));
  const setRequestField = (key, value) => setRequestForm((prev) => ({ ...prev, [key]: value }));

  const loadData = async () => {
    try {
      const [stockData, transactionData, summaryData] = await Promise.all([
        bloodBankApi.getStocks(),
        bloodBankApi.getTransactions(),
        bloodBankApi.getSummary(),
      ]);

      setStocks(Array.isArray(stockData) ? stockData : []);
      setTransactions(Array.isArray(transactionData) ? transactionData : []);
      setSummary(
        summaryData || {
          totalGroups: 0,
          totalUnits: 0,
          donationCount: 0,
          exchangeCount: 0,
          requestCount: 0,
          activeDonors: 0,
        }
      );
    } catch (error) {
      showToast(error.message || 'Failed to load blood bank data', 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const validateDonation = () => {
    if (!donationForm.bloodGroup.trim()) return 'Blood group is required.';
    if (!donationForm.donorName.trim()) return 'Donor name is required.';
    if (!/^\d{10}$/.test(donationForm.mobileNumber.trim())) return 'Donor mobile number must be 10 digits.';
    if (!donationForm.units.trim() || Number(donationForm.units) <= 0) return 'Donation units must be at least 1.';
    return '';
  };

  const validateExchange = () => {
    if (!exchangeForm.bloodGroup.trim()) return 'Blood group is required.';
    if (!exchangeForm.patientName.trim()) return 'Patient name is required.';
    if (!exchangeForm.units.trim() || Number(exchangeForm.units) <= 0) return 'Exchange units must be at least 1.';
    return '';
  };

  const validateRequest = () => {
    if (!requestForm.patientName.trim()) return 'Patient name is required.';
    if (!requestForm.patientAge.trim()) return 'Patient age is required.';
    if (!requestForm.bloodGroup.trim()) return 'Blood group is required.';
    if (!requestForm.requiredBloodGroup.trim()) return 'Required blood group is required.';
    if (!requestForm.units.trim() || Number(requestForm.units) <= 0) return 'Requested units must be at least 1.';
    return '';
  };

  const donate = async () => {
    const validation = validateDonation();
    if (validation) {
      showToast(validation, 'error');
      return;
    }

    try {
      setSubmittingDonation(true);
      await bloodBankApi.donate({
        ...donationForm,
        units: Number(donationForm.units),
      });
      showToast('Blood donation saved successfully');
      setDonationForm(EMPTY_DONATION);
      await loadData();
    } catch (error) {
      showToast(error.message || 'Donation failed', 'error');
    } finally {
      setSubmittingDonation(false);
    }
  };

  const exchange = async () => {
    const validation = validateExchange();
    if (validation) {
      showToast(validation, 'error');
      return;
    }

    try {
      setSubmittingExchange(true);
      await bloodBankApi.exchange({
        ...exchangeForm,
        units: Number(exchangeForm.units),
      });
      showToast('Blood exchange saved successfully');
      setExchangeForm(EMPTY_EXCHANGE);
      await loadData();
    } catch (error) {
      showToast(error.message || 'Exchange failed', 'error');
    } finally {
      setSubmittingExchange(false);
    }
  };

  const requestBlood = async () => {
    const validation = validateRequest();
    if (validation) {
      showToast(validation, 'error');
      return;
    }

    try {
      setSubmittingRequest(true);
      await bloodBankApi.requestBlood({
        ...requestForm,
        units: Number(requestForm.units),
      });
      showToast('Blood request saved successfully');
      setRequestForm(EMPTY_REQUEST);
      await loadData();
    } catch (error) {
      showToast(error.message || 'Blood request failed', 'error');
    } finally {
      setSubmittingRequest(false);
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
          <Text style={styles.screenTitle}>Blood Bank</Text>
          <Text style={styles.screenSubtitle}>
            Manage donors, stock, donations, and exchanges
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Blood Bank</Text>
        <Text style={styles.heroSub}>Manage stock, donor details, donation, and exchange records</Text>
      </View>

      <View style={styles.statsRow}>
        <Stat label="Groups" value={summary.totalGroups} color={Colors.primary} />
        <Stat label="Units" value={summary.totalUnits} color={Colors.success} />
        <Stat label="Donations" value={summary.donationCount} color={Colors.warning} />
        <Stat label="Exchanges" value={summary.exchangeCount} color={Colors.danger} />
        <Stat label="Requests" value={summary.requestCount || 0} color={Colors.teal} />
      </View>

      <SectionHeader title="Blood Group Storage" />
      <View style={styles.stockGrid}>
        {stocks.map((stock) => (
          <Card key={stock.id} style={styles.stockCard}>
            <Text style={styles.stockGroup}>{stock.bloodGroup}</Text>
            <Text style={styles.stockUnits}>{stock.unitsAvailable || 0} units</Text>
            <Text style={styles.stockMeta}>{stock.donorCount || 0} donors</Text>
          </Card>
        ))}
      </View>

      <Card style={styles.card}>
        <SectionHeader title="Donate Blood" />
        <Field label="Blood Group *" value={donationForm.bloodGroup} onChangeText={(v) => setDonationField('bloodGroup', v)} placeholder="A+ / O-" />
        <Field label="Donor Name *" value={donationForm.donorName} onChangeText={(v) => setDonationField('donorName', v)} placeholder="Donor name" />
        <Field label="Donor Age" value={donationForm.donorAge} onChangeText={(v) => setDonationField('donorAge', v)} placeholder="Age" keyboardType="numeric" />
        <Field label="Mobile Number *" value={donationForm.mobileNumber} onChangeText={(v) => setDonationField('mobileNumber', v)} placeholder="10 digit mobile number" keyboardType="phone-pad" />
        <Field label="Units *" value={donationForm.units} onChangeText={(v) => setDonationField('units', v)} placeholder="1" keyboardType="numeric" />
        <Field label="Notes" value={donationForm.notes} onChangeText={(v) => setDonationField('notes', v)} placeholder="Donation notes" multiline />
        <TouchableOpacity
          style={[styles.saveBtn, submittingDonation && { opacity: 0.7 }]}
          onPress={donate}
          disabled={submittingDonation}
        >
          <Text style={styles.saveText}>{submittingDonation ? 'Saving...' : 'Save Donation'}</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.card}>
        <SectionHeader title="Exchange Blood" />
        <Field label="Blood Group *" value={exchangeForm.bloodGroup} onChangeText={(v) => setExchangeField('bloodGroup', v)} placeholder="Blood group needed" />
        <Field label="Patient Name *" value={exchangeForm.patientName} onChangeText={(v) => setExchangeField('patientName', v)} placeholder="Patient name" />
        <Field label="Exchange Blood Group" value={exchangeForm.exchangeBloodGroup} onChangeText={(v) => setExchangeField('exchangeBloodGroup', v)} placeholder="Exchange blood group" />
        <Field label="Units *" value={exchangeForm.units} onChangeText={(v) => setExchangeField('units', v)} placeholder="1" keyboardType="numeric" />
        <Field label="Notes" value={exchangeForm.notes} onChangeText={(v) => setExchangeField('notes', v)} placeholder="Exchange notes" multiline />
        <TouchableOpacity
          style={[styles.saveBtn, styles.exchangeBtn, submittingExchange && { opacity: 0.7 }]}
          onPress={exchange}
          disabled={submittingExchange}
        >
          <Text style={styles.saveText}>{submittingExchange ? 'Saving...' : 'Save Exchange'}</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.card}>
        <SectionHeader title="Patient Blood Request" />
        <Field
          label="Patient Name *"
          value={requestForm.patientName}
          onChangeText={(v) => setRequestField('patientName', v)}
          placeholder="Patient name"
        />
        <Field
          label="Patient Age *"
          value={requestForm.patientAge}
          onChangeText={(v) => setRequestField('patientAge', v)}
          placeholder="Age"
          keyboardType="numeric"
        />
        <Field
          label="Blood Group *"
          value={requestForm.bloodGroup}
          onChangeText={(v) => setRequestField('bloodGroup', v)}
          placeholder="Current blood group"
        />
        <Field
          label="Required Blood Group *"
          value={requestForm.requiredBloodGroup}
          onChangeText={(v) => setRequestField('requiredBloodGroup', v)}
          placeholder="Required blood group"
        />
        <Field
          label="Blood Units *"
          value={requestForm.units}
          onChangeText={(v) => setRequestField('units', v)}
          placeholder="1"
          keyboardType="numeric"
        />
        <Field
          label="Notes"
          value={requestForm.notes}
          onChangeText={(v) => setRequestField('notes', v)}
          placeholder="Request notes"
          multiline
        />
        <TouchableOpacity
          style={[styles.saveBtn, styles.requestBtn, submittingRequest && { opacity: 0.7 }]}
          onPress={requestBlood}
          disabled={submittingRequest}
        >
          <Text style={styles.saveText}>{submittingRequest ? 'Saving...' : 'Save Request'}</Text>
        </TouchableOpacity>
      </Card>

      <SectionHeader title="Recent Blood Bank Activity" />
      <Card>
        {transactions.length === 0 ? (
          <Text style={styles.emptyText}>No blood bank activity found</Text>
        ) : (
          transactions.slice(0, 8).map((item) => (
            <View key={String(item.id)} style={styles.listItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {item.transactionType} {item.bloodGroup ? `- ${item.bloodGroup}` : ''}
                </Text>
                <Text style={styles.meta}>
                  {item.donorName || item.patientName || 'Hospital'} • {item.units || 0} units
                </Text>
                <Text style={styles.meta}>{item.notes || 'Blood bank transaction'}</Text>
              </View>
              <StatusBadge status={item.status || 'Completed'} />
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
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  stat: {
    width: '48%',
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
  stockGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  stockCard: {
    width: '48%',
    marginBottom: 8,
    padding: 14,
  },
  stockGroup: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  stockUnits: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  stockMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  card: {
    padding: 16,
    marginTop: 8,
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
  saveBtn: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  exchangeBtn: {
    backgroundColor: Colors.success,
  },
  requestBtn: {
    backgroundColor: Colors.teal,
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
