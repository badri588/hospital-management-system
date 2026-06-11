import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  RefreshControl,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import {
  Card,
  SectionHeader,
  ProgressBar,
  FormModal,
  showToast,
} from "../../components/shared";
import { operationApi, wardApi } from "../../services/api";
import { usePatientDirectory } from "../../hooks/usePatientDirectory";

const bedLegend = [
  { status: "Occupied", color: Colors.warning, icon: "O" },
  { status: "Available", color: Colors.success, icon: "A" },
  { status: "Under Cleaning", color: Colors.cyan, icon: "C" },
  { status: "Reserved", color: Colors.primary, icon: "R" },
  { status: "Critical (ICU)", color: Colors.danger, icon: "ICU" },
];

const DEFAULT_SUMMARY = {
  totalBeds: 0,
  occupied: 0,
  available: 0,
  occupancyPercent: 0,
  totalWards: 0,
};

const DEFAULT_OPERATION_SUMMARY = {
  totalOperations: 0,
  scheduled: 0,
  inProgress: 0,
  completed: 0,
};

const DEFAULT_WARD_FORM = {
  name: "",
  totalBeds: "",
  occupied: "",
  underCleaning: "0",
  reservedBeds: "0",
  criticalBeds: "0",
  status: "Active",
};

export default function WardsScreen({ navigation }) {
  const { patients, loading: patientLoading } = usePatientDirectory();
  const [wardList, setWardList] = useState([]);
  const [summary, setSummary] = useState(DEFAULT_SUMMARY);
  const [transfers, setTransfers] = useState([]);
  const [operations, setOperations] = useState([]);
  const [operationSummary, setOperationSummary] = useState(
    DEFAULT_OPERATION_SUMMARY,
  );
  const [showTransfer, setShowTransfer] = useState(false);
  const [showWardForm, setShowWardForm] = useState(false);
  const [selectedWard, setSelectedWard] = useState(null);
  const [patientSearch, setPatientSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [wardForm, setWardForm] = useState(DEFAULT_WARD_FORM);

  const patientOptions = useMemo(() => {
    return patients
      .map((patient) => {
        const name =
          patient?.name ||
          [patient?.firstName, patient?.lastName]
            .filter(Boolean)
            .join(" ")
            .trim();
        const code =
          patient?.patientCode ||
          `PAT-${String(patient?.id || "").padStart(4, "0")}`;
        return name
          ? { label: `${code} | ${name}`, value: String(patient.id) }
          : null;
      })
      .filter(Boolean);
  }, [patients]);

  const searchedPatients = useMemo(() => {
    const term = patientSearch.trim().toLowerCase();
    if (!term) return [];

    return patients
      .filter((patient) => {
        const fullName =
          patient?.name ||
          [patient?.firstName, patient?.lastName]
            .filter(Boolean)
            .join(" ")
            .trim();
        const code = String(patient?.patientCode || "").toLowerCase();
        const mobile = String(patient?.mobile || "").toLowerCase();
        const id = String(patient?.id || "").toLowerCase();

        return [fullName, code, mobile, id].some((value) =>
          value.includes(term),
        );
      })
      .slice(0, 5);
  }, [patientSearch, patients]);

  const wardNames = useMemo(
    () => wardList.map((ward) => ward.name),
    [wardList],
  );

  const setWardField = (key, value) => {
    setWardForm((prev) => ({ ...prev, [key]: value }));
  };

  const loadData = async (showRefreshState = false) => {
    try {
      if (showRefreshState) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [
        wardData,
        summaryData,
        transferData,
        operationData,
        operationSummaryData,
      ] = await Promise.all([
        wardApi.getAll(),
        wardApi.getSummary(),
        wardApi.getTransfers(),
        operationApi.getAll(),
        operationApi.getSummary(),
      ]);

      setWardList(Array.isArray(wardData) ? wardData : []);
      setSummary(summaryData || DEFAULT_SUMMARY);
      setTransfers(Array.isArray(transferData) ? transferData : []);
      setOperations(Array.isArray(operationData) ? operationData : []);
      setOperationSummary(operationSummaryData || DEFAULT_OPERATION_SUMMARY);
    } catch (error) {
      showToast(error.message || "Failed to load wards", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation?.addListener?.("focus", () => {
      loadData(true);
    });

    return unsubscribe;
  }, [navigation]);

  const saveWard = async (values) => {
    if (!values.name || !values.totalBeds || !values.occupied) {
      showToast(
        "Ward name, total beds, and occupied beds are required.",
        "error",
      );
      return;
    }

    const totalBeds = Number(values.totalBeds);
    const occupied = Number(values.occupied);
    const underCleaning = Number(values.underCleaning || 0);
    const reservedBeds = Number(values.reservedBeds || 0);
    const criticalBeds = Number(values.criticalBeds || 0);

    if (Number.isNaN(totalBeds) || totalBeds < 0) {
      showToast("Enter a valid total bed count.", "error");
      return;
    }

    if (Number.isNaN(occupied) || occupied < 0) {
      showToast("Enter a valid occupied bed count.", "error");
      return;
    }

    if (occupied > totalBeds) {
      showToast("Occupied beds cannot be greater than total beds.", "error");
      return;
    }

    try {
      await wardApi.create({
        name: values.name.trim(),
        totalBeds,
        occupied,
        underCleaning,
        reservedBeds,
        criticalBeds,
        status: values.status || "Active",
      });
      showToast("Ward created successfully");
      setWardForm(DEFAULT_WARD_FORM);
      setShowWardForm(false);
      await loadData(true);
    } catch (error) {
      showToast(error.message || "Failed to save ward", "error");
    }
  };

  const transferFields = useMemo(
    () => [
      {
        key: "patientId",
        label: "Patient",
        required: true,
        type: "select",
        options: patientOptions.map((patient) => patient.label),
      },
      {
        key: "from",
        label: "From Ward",
        required: true,
        type: "select",
        options: wardNames,
      },
      {
        key: "to",
        label: "To Ward",
        required: true,
        type: "select",
        options: wardNames,
      },
      {
        key: "reason",
        label: "Reason",
        required: false,
        placeholder: "Transfer reason",
        multiline: true,
      },
    ],
    [patientOptions, wardNames],
  );

  const handleTransfer = async (values) => {
    if (!values.patientId || !values.from || !values.to) {
      showToast("Fill required fields", "error");
      return;
    }

    if (values.from === values.to) {
      showToast("From and To ward must be different", "error");
      return;
    }

    const selectedPatient = patientOptions.find(
      (patient) => patient.label === values.patientId,
    );
    if (!selectedPatient) {
      showToast("Select a valid patient", "error");
      return;
    }

    try {
      await wardApi.transferByPatientId({
        patientId: Number(selectedPatient.value),
        from: values.from,
        to: values.to,
        reason: values.reason,
      });

      showToast(`${selectedPatient.label} transferred to ${values.to}`);
      setShowTransfer(false);
      await loadData(true);
    } catch (error) {
      showToast(error.message || "Transfer failed", "error");
    }
  };

  const combinedLoading = loading || patientLoading;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadData(true)}
        />
      }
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
          <Text style={styles.screenTitle}>Wards</Text>
          <Text style={styles.screenSubtitle}>
            Check ward occupancy, transfers, and operations
          </Text>
        </View>
      </View>

      <View style={styles.overallCard}>
        <Text style={styles.overallTitle}>Overall Bed Occupancy</Text>
        <Text style={styles.overallValue}>
          {summary.occupied || 0} / {summary.totalBeds || 0} beds
        </Text>
        <View style={styles.bigProgress}>
          <View
            style={[
              styles.bigBar,
              { width: `${summary.occupancyPercent || 0}%` },
            ]}
          />
        </View>
        <View style={styles.overallRow}>
          <Text style={styles.overallPct}>
            {summary.occupancyPercent || 0}% occupied
          </Text>
          <Text style={styles.availableText}>
            {summary.available || 0} available
          </Text>
        </View>
      </View>

      <SectionHeader title="Search Transfer Patient" />
      <Card>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, PAT-0003, mobile or ID"
          placeholderTextColor="#90A4AE"
          value={patientSearch}
          onChangeText={setPatientSearch}
        />

        {patientSearch.trim() ? (
          searchedPatients.length === 0 ? (
            <Text style={styles.helperText}>
              No patient matches your search.
            </Text>
          ) : (
            searchedPatients.map((patient) => {
              const displayName =
                patient.name ||
                [patient.firstName, patient.lastName]
                  .filter(Boolean)
                  .join(" ")
                  .trim() ||
                "Unnamed Patient";

              return (
                <View key={String(patient.id)} style={styles.patientResult}>
                  <Text style={styles.transferTitle}>{displayName}</Text>
                  <Text style={styles.transferMeta}>
                    {patient.patientCode ||
                      `PAT-${String(patient.id).padStart(4, "0")}`}
                  </Text>
                  <Text style={styles.transferMeta}>
                    Mobile: {patient.mobile || "N/A"} | Status:{" "}
                    {patient.status || "Active"}
                  </Text>
                </View>
              );
            })
          )
        ) : (
          <Text style={styles.helperText}>
            Search a patient here to confirm their details before transferring.
          </Text>
        )}
      </Card>

      <SectionHeader
        title="Ward-wise Status"
        action="+ Add Ward"
        onAction={() => {
          setWardForm(DEFAULT_WARD_FORM);
          setShowWardForm(true);
        }}
      />
      <TouchableOpacity
        style={styles.transferQuickBtn}
        onPress={() => setShowTransfer(true)}
      >
        <Text style={styles.transferQuickText}>+ Transfer Patient</Text>
      </TouchableOpacity>

      {combinedLoading ? (
        <Card>
          <Text style={styles.loadingText}>Loading wards...</Text>
        </Card>
      ) : wardList.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>No wards found</Text>
        </Card>
      ) : (
        <View style={styles.wardGrid}>
          {wardList.map((ward) => {
            const pct = ward.totalBeds
              ? Math.round((ward.occupied / ward.totalBeds) * 100)
              : 0;
            const avail = (ward.totalBeds || 0) - (ward.occupied || 0);
            const color =
              pct >= 90
                ? Colors.danger
                : pct >= 70
                  ? Colors.warning
                  : Colors.success;

            return (
              <TouchableOpacity
                key={ward.id}
                style={styles.wardCard}
                onPress={() => setSelectedWard(ward)}
              >
                <Text style={styles.wardName}>{ward.name}</Text>
                <Text style={[styles.wardOcc, { color }]}>
                  {ward.occupied}/{ward.totalBeds}
                </Text>
                <ProgressBar
                  value={ward.occupied || 0}
                  max={ward.totalBeds || 1}
                />
                <Text style={styles.wardAvail}>{avail} available</Text>
                <Text style={[styles.wardPct, { color }]}>{pct}%</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <SectionHeader title="Bed Status Legend" />
      <View style={styles.legendCard}>
        {bedLegend.map((legend) => (
          <View key={legend.status} style={styles.legendRow}>
            <Text style={styles.legendIcon}>{legend.icon}</Text>
            <Text style={[styles.legendStatus, { color: legend.color }]}>
              {legend.status}
            </Text>
          </View>
        ))}
      </View>

      <SectionHeader title="Operation Theater" />
      <View style={styles.operationSummaryRow}>
        <SummaryBox
          label="Total"
          value={String(operationSummary.totalOperations || 0)}
          color={Colors.primary}
        />
        <SummaryBox
          label="Scheduled"
          value={String(operationSummary.scheduled || 0)}
          color={Colors.warning}
        />
        <SummaryBox
          label="In Progress"
          value={String(operationSummary.inProgress || 0)}
          color={Colors.danger}
        />
        <SummaryBox
          label="Completed"
          value={String(operationSummary.completed || 0)}
          color={Colors.success}
        />
      </View>

      <Card>
        {operations.length === 0 ? (
          <Text style={styles.emptyText}>No operation theater cases found</Text>
        ) : (
          operations.slice(0, 5).map((operation, index) => (
            <View
              key={String(operation.id)}
              style={[
                styles.transferRow,
                index !== Math.min(operations.length, 5) - 1 &&
                  styles.rowDivider,
              ]}
            >
              <Text style={styles.transferTitle}>
                {operation.operationName}
              </Text>
              <Text style={styles.transferMeta}>
                {operation.patientName} - {operation.surgeonName}
              </Text>
              <Text style={styles.transferMeta}>
                {operation.department} - {operation.theaterName} -{" "}
                {operation.status || "Scheduled"}
              </Text>
            </View>
          ))
        )}
      </Card>

      <SectionHeader title="Recent Transfers" />
      <Card>
        {transfers.length === 0 ? (
          <Text style={styles.emptyText}>No ward transfers recorded</Text>
        ) : (
          transfers.slice(0, 5).map((transfer, index) => (
            <View
              key={String(transfer.id)}
              style={[
                styles.transferRow,
                index !== Math.min(transfers.length, 5) - 1 &&
                  styles.rowDivider,
              ]}
            >
              <Text style={styles.transferTitle}>{transfer.patientName}</Text>
              <Text style={styles.transferMeta}>
                {transfer.fromWard} {"\u2192"} {transfer.toWard}
              </Text>
              <Text style={styles.transferMeta}>
                {transfer.status || "Transferred"}
              </Text>
            </View>
          ))
        )}
      </Card>

      <View style={{ height: 30 }} />

      <Modal
        visible={!!selectedWard}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedWard(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedWard && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>{selectedWard.name}</Text>
                  <TouchableOpacity onPress={() => setSelectedWard(null)}>
                    <Text style={styles.closeText}>x</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.infoRow}>
                  <InfoBox
                    label="Total Beds"
                    value={selectedWard.totalBeds}
                    color={Colors.primary}
                  />
                  <InfoBox
                    label="Occupied"
                    value={selectedWard.occupied}
                    color={Colors.danger}
                  />
                  <InfoBox
                    label="Available"
                    value={
                      (selectedWard.totalBeds || 0) -
                      (selectedWard.occupied || 0)
                    }
                    color={Colors.success}
                  />
                </View>

                <ProgressBar
                  value={selectedWard.occupied || 0}
                  max={selectedWard.totalBeds || 1}
                />
                <Text style={styles.occupancyText}>
                  {selectedWard.totalBeds
                    ? Math.round(
                        (selectedWard.occupied / selectedWard.totalBeds) * 100,
                      )
                    : 0}
                  % occupancy
                </Text>

                <View style={styles.actionGroup}>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: Colors.primary },
                    ]}
                    onPress={() => {
                      setSelectedWard(null);
                      setShowTransfer(true);
                    }}
                  >
                    <Text style={styles.actionBtnText}>
                      Transfer Patient Here
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: Colors.teal }]}
                    onPress={() => {
                      showToast("Bed chart feature coming soon");
                      setSelectedWard(null);
                    }}
                  >
                    <Text style={styles.actionBtnText}>View Bed Chart</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <FormModal
        visible={showTransfer}
        title="Transfer Patient"
        fields={transferFields}
        onSubmit={handleTransfer}
        onClose={() => setShowTransfer(false)}
        submitLabel="Transfer"
        submitColor={Colors.primary}
      />

      <FormModal
        visible={showWardForm}
        title="Add Ward / Beds"
        fields={[
          {
            key: "name",
            label: "Ward Name *",
            placeholder: "General Ward / ICU",
          },
          {
            key: "totalBeds",
            label: "Total Beds *",
            keyboardType: "numeric",
            placeholder: "60",
          },
          {
            key: "occupied",
            label: "Occupied Beds *",
            keyboardType: "numeric",
            placeholder: "24",
          },
          {
            key: "underCleaning",
            label: "Under Cleaning",
            keyboardType: "numeric",
            placeholder: "0",
          },
          {
            key: "reservedBeds",
            label: "Reserved Beds",
            keyboardType: "numeric",
            placeholder: "0",
          },
          {
            key: "criticalBeds",
            label: "Critical Beds",
            keyboardType: "numeric",
            placeholder: "0",
          },
          {
            key: "status",
            label: "Status",
            type: "select",
            options: ["Active", "Maintenance", "Closed"],
          },
        ]}
        onSubmit={saveWard}
        onClose={() => setShowWardForm(false)}
        submitLabel="Save Ward"
        submitColor={Colors.teal}
      />
    </ScrollView>
  );
}

function InfoBox({ label, value, color }) {
  return (
    <View style={styles.infoBox}>
      <Text style={[styles.infoValue, { color }]}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

function SummaryBox({ label, value, color }) {
  return (
    <View style={styles.summaryBox}>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingTop: 12,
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
  overallCard: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 16,
    padding: 20,
    marginBottom: 8,
  },
  overallTitle: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    fontWeight: "600",
  },
  overallValue: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 4,
  },
  bigProgress: {
    height: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 5,
    marginTop: 10,
    overflow: "hidden",
  },
  bigBar: {
    height: 10,
    backgroundColor: Colors.cyan,
    borderRadius: 5,
  },
  overallRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  overallPct: {
    color: Colors.cyan,
    fontSize: 13,
    fontWeight: "700",
  },
  availableText: {
    color: Colors.cyan,
    fontSize: 13,
    fontWeight: "700",
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
    marginBottom: 10,
  },
  patientResult: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  helperText: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  transferQuickBtn: {
    alignSelf: "flex-end",
    marginTop: -2,
    marginBottom: 10,
    backgroundColor: "#EEF3FF",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  transferQuickText: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  wardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  wardCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    width: "48%",
    marginBottom: 10,
    ...Shadows.card,
  },
  wardName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  wardOcc: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
  },
  wardAvail: {
    fontSize: 11,
    color: Colors.success,
    marginTop: 4,
    fontWeight: "600",
  },
  wardPct: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },
  legendCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    ...Shadows.card,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  legendIcon: {
    width: 38,
    fontSize: 14,
    marginRight: 10,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  legendStatus: {
    fontSize: 14,
    fontWeight: "600",
  },
  operationSummaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
    gap: 8,
  },
  summaryBox: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    flexGrow: 1,
    flexBasis: "23%",
    alignItems: "center",
    ...Shadows.card,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "700",
    marginTop: 3,
    textAlign: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  closeText: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontWeight: "700",
  },
  infoRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  infoBox: {
    flex: 1,
    backgroundColor: "#F0F4FF",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  infoValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginTop: 2,
    textAlign: "center",
  },
  occupancyText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  actionGroup: {
    marginTop: 16,
    gap: 10,
  },
  actionBtn: {
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  actionBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  transferRow: {
    paddingVertical: 10,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  transferTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  transferMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
});
