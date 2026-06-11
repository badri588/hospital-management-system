import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Alert,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import {
  Card,
  SectionHeader,
  StatCard,
  DutyBadge,
  showToast,
} from "../../components/shared";
import { nurseApi, securityApi, cleaningApi } from "../../services/api";

export default function StaffScreen({ navigation }) {
  const [nurses, setNurses] = useState([]);
  const [securityStaff, setSecurityStaff] = useState([]);
  const [cleaningStaff, setCleaningStaff] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const loadStaff = async () => {
    try {
      const [nurseData, securityData, cleaningData] = await Promise.all([
        nurseApi.getAll(),
        securityApi.getAll(),
        cleaningApi.getAll(),
      ]);

      setNurses(Array.isArray(nurseData) ? nurseData : []);
      setSecurityStaff(Array.isArray(securityData) ? securityData : []);
      setCleaningStaff(Array.isArray(cleaningData) ? cleaningData : []);
    } catch (error) {
      showToast(error.message || "Failed to load staff overview", "error");
    }
  };

  useEffect(() => {
    loadStaff();

    const unsubscribe = navigation?.addListener?.("focus", () => {
      loadStaff();
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  const editStaff = () => {
    if (!selectedStaff) return;

    const routeMap = {
      Nurse: "AddNurse",
      Security: "AddSecurity",
      Cleaning: "AddCleaningStaff",
    };

    const routeName = routeMap[selectedStaff.type];
    if (!routeName) return;

    const payloadKey =
      selectedStaff.type === "Nurse"
        ? "nurse"
        : selectedStaff.type === "Security"
          ? "security"
          : "cleaning";

    setSelectedStaff(null);
    navigation.navigate(routeName, {
      mode: "edit",
      [payloadKey]: selectedStaff,
    });
  };

  const deleteStaff = () => {
    if (!selectedStaff) return;

    const apiMap = {
      Nurse: nurseApi,
      Security: securityApi,
      Cleaning: cleaningApi,
    };

    const api = apiMap[selectedStaff.type];
    if (!api) return;

    Alert.alert(
      `Delete ${selectedStaff.type}`,
      `Delete ${selectedStaff.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(selectedStaff.id);
              setSelectedStaff(null);
              showToast(`${selectedStaff.type} deleted successfully`);
              await loadStaff();
            } catch (error) {
              showToast(
                error.message || `${selectedStaff.type} delete failed`,
                "error",
              );
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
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
          <Text style={styles.heroTitle}>Security & Support</Text>
          <Text style={styles.heroSubtitle}>
            Nurses, security staff, and cleaning staff from the backend
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Security & Support</Text>
        <Text style={styles.heroSubtitle}>
          Nurses, security staff, and cleaning staff from the backend
        </Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          label="Nurses"
          value={String(nurses.length)}
          icon="🩺"
          color={Colors.primary}
        />
        <StatCard
          label="Security"
          value={String(securityStaff.length)}
          icon="🛡️"
          color={Colors.warning}
        />
      </View>

      <View style={[styles.statsRow, { marginTop: 8 }]}>
        <StatCard
          label="Cleaning"
          value={String(cleaningStaff.length)}
          icon="🧹"
          color={Colors.teal}
        />
        <StatCard
          label="Total"
          value={String(
            nurses.length + securityStaff.length + cleaningStaff.length,
          )}
          icon="👥"
          color={Colors.success}
        />
      </View>

      <SectionHeader title="Quick Actions" />
      <View style={styles.actionsRow}>
        <ActionCard
          label="Add Nurse"
          icon="🩺"
          onPress={() => navigation.navigate("AddNurse")}
        />
        <ActionCard
          label="Add Security"
          icon="🛡️"
          onPress={() => navigation.navigate("AddSecurity")}
        />
        <ActionCard
          label="Add Cleaning"
          icon="🧹"
          onPress={() => navigation.navigate("AddCleaningStaff")}
        />
      </View>

      <SectionHeader title="Nurses" />
      <Card>
        {nurses.length === 0 ? (
          <Text style={styles.emptyText}>No nurses found</Text>
        ) : (
          nurses
            .slice(0, 5)
            .map((item, index) => (
              <Row
                key={String(item.id)}
                title={item.name}
                subtitle={`${item.department || "Department N/A"} • ${item.wardName || "Ward N/A"}`}
                status={item.status || "Active"}
                startTime={item.startTime}
                endTime={item.endTime}
                showDivider={index !== Math.min(nurses.length, 5) - 1}
                onPress={() => setSelectedStaff({ type: "Nurse", ...item })}
              />
            ))
        )}
      </Card>

      <SectionHeader title="Security" />
      <Card>
        {securityStaff.length === 0 ? (
          <Text style={styles.emptyText}>No security staff found</Text>
        ) : (
          securityStaff
            .slice(0, 5)
            .map((item, index) => (
              <Row
                key={String(item.id)}
                title={item.name}
                subtitle={`${item.employeeId || "Employee ID N/A"} • ${item.assignedGate || "Gate N/A"}`}
                status={item.status || "Active"}
                startTime={item.startTime}
                endTime={item.endTime}
                showDivider={index !== Math.min(securityStaff.length, 5) - 1}
                onPress={() => setSelectedStaff({ type: "Security", ...item })}
              />
            ))
        )}
      </Card>

      <SectionHeader title="Cleaning" />
      <Card>
        {cleaningStaff.length === 0 ? (
          <Text style={styles.emptyText}>No cleaning staff found</Text>
        ) : (
          cleaningStaff
            .slice(0, 5)
            .map((item, index) => (
              <Row
                key={String(item.id)}
                title={item.name}
                subtitle={`${item.employeeId || "Employee ID N/A"} • ${item.assignedArea || "Area N/A"}`}
                status={item.status || "Active"}
                startTime={item.startTime}
                endTime={item.endTime}
                showDivider={index !== Math.min(cleaningStaff.length, 5) - 1}
                onPress={() => setSelectedStaff({ type: "Cleaning", ...item })}
              />
            ))
        )}
      </Card>

      <Modal
        visible={!!selectedStaff}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedStaff(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedStaff && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.sheetContent}
              >
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetKicker}>
                      {selectedStaff.type}
                    </Text>
                    <Text style={styles.sheetTitle}>
                      {selectedStaff.name || "Staff Details"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setSelectedStaff(null)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.closeBtn}>×</Text>
                  </TouchableOpacity>
                </View>

                {selectedStaff.profileImageUrl ? (
                  <Image
                    source={{ uri: selectedStaff.profileImageUrl }}
                    style={styles.profilePhoto}
                  />
                ) : null}

                <View style={styles.statusRow}>
                  <DutyBadge
                    status={selectedStaff.status || "Active"}
                    startTime={selectedStaff.startTime}
                    endTime={selectedStaff.endTime}
                  />
                </View>

                <View style={styles.sheetSection}>
                  <DetailRow label="Name" value={selectedStaff.name || "N/A"} />
                  {selectedStaff.type === "Nurse" ? (
                    <>
                      <DetailRow
                        label="Department"
                        value={selectedStaff.department || "N/A"}
                      />
                      <DetailRow
                        label="Qualification"
                        value={selectedStaff.qualification || "N/A"}
                      />
                      <DetailRow
                        label="Ward"
                        value={selectedStaff.wardName || "N/A"}
                      />
                      <DetailRow
                        label="Shift"
                        value={selectedStaff.shift || "N/A"}
                      />
                      <DetailRow
                        label="Mobile"
                        value={selectedStaff.mobile || "N/A"}
                      />
                    </>
                  ) : null}
                  {selectedStaff.type === "Security" ? (
                    <>
                      <DetailRow
                        label="Employee ID"
                        value={selectedStaff.employeeId || "N/A"}
                      />
                      <DetailRow
                        label="Gate"
                        value={selectedStaff.assignedGate || "N/A"}
                      />
                      <DetailRow
                        label="Shift"
                        value={selectedStaff.shift || "N/A"}
                      />
                      <DetailRow
                        label="Mobile"
                        value={selectedStaff.mobile || "N/A"}
                      />
                    </>
                  ) : null}
                  {selectedStaff.type === "Cleaning" ? (
                    <>
                      <DetailRow
                        label="Employee ID"
                        value={selectedStaff.employeeId || "N/A"}
                      />
                      <DetailRow
                        label="Area"
                        value={selectedStaff.assignedArea || "N/A"}
                      />
                      <DetailRow
                        label="Shift"
                        value={selectedStaff.shift || "N/A"}
                      />
                      <DetailRow
                        label="Mobile"
                        value={selectedStaff.mobile || "N/A"}
                      />
                    </>
                  ) : null}
                </View>

                <View style={styles.sheetActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: Colors.teal }]}
                    onPress={editStaff}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.actionBtnText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: "#E53935" }]}
                    onPress={deleteStaff}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.actionBtnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function ActionCard({ label, icon, onPress }) {
  return (
    <TouchableOpacity
      style={styles.actionCard}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function Row({ title, subtitle, status, startTime, endTime, showDivider, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.row, showDivider && styles.rowDivider]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowMeta}>{subtitle}</Text>
      </View>
      <DutyBadge status={status} startTime={startTime} endTime={endTime} />
    </TouchableOpacity>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 24,
  },
  screenHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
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
  hero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    ...Shadows.card,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: -4,
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  actionCard: {
    width: "31%",
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
    ...Shadows.card,
  },
  actionIcon: {
    fontSize: 20,
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  rowMeta: {
    marginTop: 3,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 14,
    maxHeight: "80%",
    minHeight: 280,
  },
  sheetContent: {
    paddingBottom: 18,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  sheetKicker: {
    fontSize: 12,
    fontWeight: "800",
    color: Colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#EEF3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtn: {
    fontSize: 18,
    color: Colors.textPrimary,
    fontWeight: "800",
  },
  statusRow: {
    alignItems: "flex-start",
    marginBottom: 12,
  },
  sheetSection: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  profilePhoto: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignSelf: "center",
    marginBottom: 12,
    backgroundColor: "#EEF3FF",
  },
  detailRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  detailLabel: {
    width: 120,
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  sheetActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  actionBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
