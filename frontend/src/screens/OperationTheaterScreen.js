import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Colors, Shadows } from "../theme";
import {
  Card,
  SectionHeader,
  StatusBadge,
  showToast,
} from "../components/shared";
import { financeApi, operationApi, patientApi } from "../services/api";

const CATEGORIES = [
  "Major Surgery",
  "Cardiac",
  "Orthopedic",
  "Neuro",
  "General Surgery",
  "Gynecology",
  "ENT",
];

const DEFAULT_FORM = {
  patientId: "",
  patientName: "",
  patientMobile: "",
  patientAge: "",
  disease: "",
  surgeonName: "",
  operationName: "",
  operationCategory: "",
  department: "General",
  theaterName: "",
  status: "",
  priority: "",
  operationFee: "",
  paymentType: "Cash",
  insuranceProvider: "",
  insuranceScheme: "",
  insurancePolicyNumber: "",
  insuranceClaimNumber: "",
  cashAmount: "",
  insuranceAmount: "",
};

const MAX_LENGTHS = {
  patientId: 5,
  patientMobile: 10,
  patientAge: 2,
  operationFee: 5,
  insuranceAmount: 5,
  cashAmount: 5,
};

export default function OperationTheaterScreen({ navigation }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [patientSearch, setPatientSearch] = useState("");
  const [patientResults, setPatientResults] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalOperations: 0,
    scheduled: 0,
    inProgress: 0,
    completed: 0,
    majorOperations: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const setField = (key, value) =>
    setForm((prev) => ({
      ...prev,
      [key]:
        key === "patientMobile"
          ? String(value || "").replace(/\D/g, "").slice(0, 10)
          : key === "patientAge"
            ? String(value || "").replace(/\D/g, "").slice(0, 2)
            : key === "patientId" ||
                key === "operationFee" ||
                key === "insuranceAmount" ||
                key === "cashAmount"
              ? String(value || "").replace(/\D/g, "").slice(0, MAX_LENGTHS[key])
              : value,
    }));

  const fillPatient = (patient) => {
    const name =
      patient?.name ||
      [patient?.firstName, patient?.lastName]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      "Unknown";

    setSelectedPatient(patient);
    setForm((prev) => ({
      ...prev,
      patientId: String(
        patient?.id || patient?.patientId || prev.patientId || "",
      ),
      patientName: name,
      patientMobile:
        patient?.mobile || patient?.phone || prev.patientMobile || "",
      patientAge: String(patient?.age || prev.patientAge || ""),
    }));
  };

  const searchPatient = async () => {
    const query = patientSearch.trim();

    if (!query) {
      showToast("Enter patient ID or name", "error");
      return;
    }

    try {
      const result = await patientApi.lookup(query);
      const matches = Array.isArray(result) ? result : result ? [result] : [];

      if (matches.length === 0) {
        setPatientResults([]);
        setSelectedPatient(null);
        showToast("Patient not found", "error");
        return;
      }

      setPatientResults(matches);
      fillPatient(matches[0]);
      showToast("Patient found");
    } catch (error) {
      showToast(error.message || "Patient search failed", "error");
    }
  };

  const loadData = async () => {
    try {
      const [data, stats] = await Promise.all([
        operationApi.getAll(),
        operationApi.getSummary(),
      ]);
      setItems(Array.isArray(data) ? data : []);
      setSummary(
        stats || {
          totalOperations: 0,
          scheduled: 0,
          inProgress: 0,
          completed: 0,
          majorOperations: 0,
        },
      );
    } catch (error) {
      showToast(
        error.message || "Failed to load operation theater data",
        "error",
      );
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

  const validate = () => {
    if (!form.patientName.trim()) return "Patient name is required.";
    if (!form.patientMobile.trim()) return "Patient mobile number is required.";
    if (!/^\d{10}$/.test(form.patientMobile.trim()))
      return "Patient mobile number must be 10 digits.";
    if (!form.patientName.trim()) return "Patient name is required.";
    if (!form.patientAge.trim()) return "Patient age is required.";
    if (!form.disease.trim()) return "Disease is required.";
    if (!form.surgeonName.trim()) return "Doctor name is required.";
    if (!form.operationName.trim()) return "Operation name is required.";
    if (!form.operationCategory.trim())
      return "Operation category is required.";
    if (!form.department.trim()) return "Department is required.";
    if (!form.theaterName.trim()) return "Theater name is required.";
    if (!form.operationFee.trim() || Number(form.operationFee) <= 0)
      return "Operation fee is required.";
    if (form.paymentType !== "Cash" && form.paymentType !== "Online") {
      if (!form.insuranceProvider.trim())
        return "Insurance provider is required.";
      if (!form.insuranceScheme.trim()) return "Insurance scheme is required.";
      if (!form.insuranceAmount.trim() || Number(form.insuranceAmount) <= 0) {
        return "Insurance amount is required.";
      }
    }
    return "";
  };

  const patientDetailsLabel = selectedPatient
    ? selectedPatient.patientCode ||
      (selectedPatient.id
        ? `PAT-${String(selectedPatient.id).padStart(4, "0")}`
        : "")
    : "";

  const save = async () => {
    const validation = validate();
    if (validation) {
      showToast(validation, "error");
      return;
    }

    try {
      setSubmitting(true);
      await operationApi.create({
        ...form,
        patientId: form.patientId ? Number(form.patientId) : null,
        patientAge: String(form.patientAge),
        operationFee: String(form.operationFee),
        cashAmount: form.cashAmount || "",
        insuranceAmount: form.insuranceAmount || "",
        paymentType: paymentMethod,
        paymentMethod,
      });

      if (paymentMethod === "Online") {
        navigation.navigate("RazorpayPayment", {
          patientId: form.patientId ? Number(form.patientId) : null,
          patientName: form.patientName,
          mobile: form.patientMobile,
          amount: form.operationFee,
          purpose: `Operation - ${form.operationName}`,
          paymentMode: "Online",
          incomeSource: "Surgery",
          successRoute: "Finance",
          successParams: { refreshToken: Date.now() },
        });
        return;
      }

      await financeApi.createBill({
        patientId: form.patientId ? Number(form.patientId) : null,
        patient: form.patientName,
        services: `Operation - ${form.operationName}`,
        amount: Number(form.operationFee),
        mode: paymentMethod,
        status: "Paid",
        incomeSource: "Surgery",
      });

      showToast("Operation case saved successfully");
      setForm(DEFAULT_FORM);
      setPaymentMethod("Cash");
      await loadData();
      navigation.navigate("Finance", { refreshToken: Date.now() });
    } catch (error) {
      showToast(error.message || "Operation save failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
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
          <Text style={styles.screenTitle}>Operation Theater</Text>
          <Text style={styles.screenSubtitle}>
            Track surgery bookings and theater operations
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Operation Theater</Text>
        <Text style={styles.heroSub}>
          Track major surgeries, patient details, and status updates
        </Text>
      </View>

      <View style={styles.statsRow}>
        <Stat
          label="Total"
          value={summary.totalOperations}
          color={Colors.primary}
        />
        <Stat
          label="Scheduled"
          value={summary.scheduled}
          color={Colors.warning}
        />
        <Stat
          label="In Progress"
          value={summary.inProgress}
          color={Colors.danger}
        />
        <Stat
          label="Completed"
          value={summary.completed}
          color={Colors.success}
        />
      </View>

      <Card style={styles.card}>
        <SectionHeader title="Major Operation Form" />

        <Text style={styles.label}>Search Patient</Text>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by patient ID or name"
            placeholderTextColor="#90A4AE"
            value={patientSearch}
            onChangeText={setPatientSearch}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={searchPatient}>
            <Text style={styles.searchBtnText}>Search</Text>
          </TouchableOpacity>
        </View>

        {patientResults.length > 0 ? (
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>Search Results</Text>
            {patientResults.map((patient) => {
              const name =
                patient?.name ||
                [patient?.firstName, patient?.lastName]
                  .filter(Boolean)
                  .join(" ")
                  .trim() ||
                "Unknown";
              const code =
                patient?.patientCode ||
                (patient?.id
                  ? `PAT-${String(patient.id).padStart(4, "0")}`
                  : "-");

              return (
                <TouchableOpacity
                  key={String(patient?.id || code)}
                  style={styles.resultItem}
                  onPress={() => fillPatient(patient)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.resultName}>{name}</Text>
                    <Text style={styles.resultMeta}>
                      {code} • {patient?.mobile || "N/A"}
                    </Text>
                  </View>
                  <Text style={styles.pickText}>Select</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {selectedPatient ? (
          <View style={styles.patientBox}>
            <Text style={styles.patientName}>{form.patientName}</Text>
            <Text style={styles.patientMeta}>
              ID: {patientDetailsLabel || "-"}
            </Text>
            <Text style={styles.patientMeta}>
              Mobile: {form.patientMobile || "N/A"}
            </Text>
            <Text style={styles.patientMeta}>
              Age: {form.patientAge || "N/A"}
            </Text>
          </View>
        ) : null}

        <Field
          label="Patient ID"
          value={form.patientId}
          onChangeText={(v) => setField("patientId", v)}
          placeholder="Optional patient ID"
          keyboardType="numeric"
          maxLength={MAX_LENGTHS.patientId}
        />
        <Field
          label="Patient Name *"
          value={form.patientName}
          onChangeText={(v) => setField("patientName", v)}
          placeholder="Patient name"
        />
        <Field
          label="Patient Mobile *"
          value={form.patientMobile}
          onChangeText={(v) => setField("patientMobile", v)}
          placeholder="10 digit mobile number"
          keyboardType="phone-pad"
          maxLength={MAX_LENGTHS.patientMobile}
        />
        <Field
          label="Age *"
          value={form.patientAge}
          onChangeText={(v) => setField("patientAge", v)}
          placeholder="Age"
          keyboardType="numeric"
          maxLength={MAX_LENGTHS.patientAge}
        />
        <Field
          label="Disease / Diagnosis *"
          value={form.disease}
          onChangeText={(v) => setField("disease", v)}
          placeholder="Disease or diagnosis"
        />
        <Field
          label="Doctor Name *"
          value={form.surgeonName}
          onChangeText={(v) => setField("surgeonName", v)}
          placeholder="Doctor name"
        />
        <Field
          label="Operation Name *"
          value={form.operationName}
          onChangeText={(v) => setField("operationName", v)}
          placeholder="Bypass Surgery"
        />

        <Text style={styles.label}>Major Category *</Text>
        <View style={styles.chipsRow}>
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.chip,
                form.operationCategory === category && styles.chipActive,
              ]}
              onPress={() => setField("operationCategory", category)}
            >
              <Text
                style={[
                  styles.chipText,
                  form.operationCategory === category && styles.chipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Field
          label="Department *"
          value={form.department}
          onChangeText={(v) => setField("department", v)}
          placeholder="Cardiology / Orthopedics"
        />
        <Field
          label="Theater Name *"
          value={form.theaterName}
          onChangeText={(v) => setField("theaterName", v)}
          placeholder="OT-1"
        />
        <Field
          label="Status"
          value={form.status}
          onChangeText={(v) => setField("status", v)}
          placeholder="Scheduled / In Progress / Completed"
        />
        <Field
          label="Priority"
          value={form.priority}
          onChangeText={(v) => setField("priority", v)}
          placeholder="Routine / High / Emergency"
        />

        <View style={styles.paymentSection}>
          <Text style={styles.label}>Operation Fee *</Text>
          <Field
            label=""
            value={form.operationFee}
            onChangeText={(v) => setField("operationFee", v)}
            placeholder="Operation amount"
            keyboardType="numeric"
            maxLength={MAX_LENGTHS.operationFee}
          />

          <Text style={styles.label}>Payment Method</Text>
          <View style={styles.paymentRow}>
            {[
              "Cash",
              "Online",
              "Aarogyasri",
              "Insurance",
              "Other Health Insurance",
            ].map((method) => {
              const active = paymentMethod === method;
              return (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentChoice,
                    active && styles.paymentChoiceActive,
                  ]}
                  onPress={() => setPaymentMethod(method)}
                >
                  <Text
                    style={[
                      styles.paymentChoiceText,
                      active && styles.paymentChoiceTextActive,
                    ]}
                  >
                    {method}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.helperText}>
            Cash creates a finance bill directly. Online opens Razorpay and
            saves the bill after success.
          </Text>

          {paymentMethod !== "Cash" && paymentMethod !== "Online" ? (
            <View style={styles.insuranceBox}>
              <Text style={styles.sectionMiniTitle}>Insurance Details</Text>

              <Field
                label="Insurance Provider *"
                value={form.insuranceProvider}
                onChangeText={(v) => setField("insuranceProvider", v)}
                placeholder="Aarogyasri / Private insurance"
              />
              <Field
                label="Insurance Scheme *"
                value={form.insuranceScheme}
                onChangeText={(v) => setField("insuranceScheme", v)}
                placeholder="Scheme name"
              />
              <Field
                label="Policy Number"
                value={form.insurancePolicyNumber}
                onChangeText={(v) => setField("insurancePolicyNumber", v)}
                placeholder="Policy number"
              />
              <Field
                label="Claim Number"
                value={form.insuranceClaimNumber}
                onChangeText={(v) => setField("insuranceClaimNumber", v)}
                placeholder="Claim reference"
              />
              <Field
                label="Insurance Amount *"
                value={form.insuranceAmount}
                onChangeText={(v) => setField("insuranceAmount", v)}
                placeholder="Amount covered by insurance"
                keyboardType="numeric"
                maxLength={MAX_LENGTHS.insuranceAmount}
              />
              <Field
                label="Cash Amount"
                value={form.cashAmount}
                onChangeText={(v) => setField("cashAmount", v)}
                placeholder="Amount paid in cash"
                keyboardType="numeric"
                maxLength={MAX_LENGTHS.cashAmount}
              />
            </View>
          ) : (
            <View style={styles.insuranceBox}>
              <Text style={styles.sectionMiniTitle}>Payment Split</Text>
              <Field
                label="Cash Amount"
                value={form.cashAmount}
                onChangeText={(v) => setField("cashAmount", v)}
                placeholder="Cash amount"
                keyboardType="numeric"
                maxLength={MAX_LENGTHS.cashAmount}
              />
              <Field
                label="Insurance Amount"
                value={form.insuranceAmount}
                onChangeText={(v) => setField("insuranceAmount", v)}
                placeholder="Insurance amount"
                keyboardType="numeric"
                maxLength={MAX_LENGTHS.insuranceAmount}
              />
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, submitting && { opacity: 0.7 }]}
          onPress={save}
          disabled={submitting}
        >
          <Text style={styles.saveText}>
            {submitting ? "Saving..." : "Save Operation"}
          </Text>
        </TouchableOpacity>
      </Card>

      <SectionHeader title="Current Cases" />
      <Card>
        {items.length === 0 ? (
          <Text style={styles.emptyText}>No operation theater cases found</Text>
        ) : (
          items.slice(0, 8).map((item) => (
            <View key={String(item.id)} style={styles.listItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.patientName}</Text>
                <Text style={styles.meta}>
                  {item.patientAge} years • {item.disease}
                </Text>
                <Text style={styles.meta}>
                  {item.operationName} • {item.operationCategory}
                </Text>
                <Text style={styles.meta}>
                  {item.surgeonName} • {item.theaterName}
                </Text>
              </View>
              <StatusBadge status={item.status || "Scheduled"} />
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
      <TextInput
        style={styles.input}
        placeholderTextColor="#90A4AE"
        {...props}
      />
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
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
  },
  heroSub: {
    color: "rgba(255,255,255,0.75)",
    marginTop: 4,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  stat: {
    width: "48%",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    borderLeftWidth: 4,
    ...Shadows.card,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginTop: 2,
  },
  card: {
    padding: 16,
  },
  paymentSection: {
    marginTop: 4,
    marginBottom: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  insuranceBox: {
    backgroundColor: "#EEF5FF",
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
    marginBottom: 10,
  },
  sectionMiniTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  field: {
    marginBottom: 12,
  },
  searchRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
  },
  searchBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  searchBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
  resultBox: {
    backgroundColor: "#EEF5FF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  resultTitle: {
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#D9E4F5",
    gap: 10,
  },
  resultName: {
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  resultMeta: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  pickText: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  patientBox: {
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  patientName: {
    color: Colors.textPrimary,
    fontWeight: "900",
    fontSize: 15,
  },
  patientMeta: {
    color: Colors.textSecondary,
    fontWeight: "700",
    fontSize: 12,
    marginTop: 3,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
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
    backgroundColor: "#F8FAFF",
  },
  paymentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 2,
    marginBottom: 10,
  },
  paymentChoice: {
    flexBasis: "48%",
    backgroundColor: "#F8FAFF",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  paymentChoiceActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  paymentChoiceText: {
    fontSize: 13,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  paymentChoiceTextActive: {
    color: Colors.white,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#EEF3FF",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: "#fff",
  },
  saveBtn: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  saveText: {
    color: "#fff",
    fontWeight: "800",
  },
  helperText: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  emptyText: {
    textAlign: "center",
    color: Colors.textSecondary,
    paddingVertical: 12,
    fontWeight: "600",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  name: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
