import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Colors, Shadows } from "../theme";
import { Card, SectionHeader, StatusBadge, showToast } from "../components/shared";
import { cleaningApi, doctorApi, nurseApi, securityApi } from "../services/api";

const SECTION_CONFIG = [
  {
    key: "doctors",
    title: "Doctors",
    icon: "👨‍⚕️",
    color: Colors.primary,
  },
  {
    key: "nurses",
    title: "Nurses",
    icon: "🩺",
    color: Colors.teal,
  },
  {
    key: "security",
    title: "Security",
    icon: "🛡️",
    color: Colors.warning,
  },
  {
    key: "cleaning",
    title: "Cleaning",
    icon: "🧹",
    color: Colors.success,
  },
];

export default function BackupDataScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const [data, setData] = useState({
    doctors: [],
    nurses: [],
    security: [],
    cleaning: [],
  });

  const loadData = async (showRefreshState = false) => {
    try {
      if (showRefreshState) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [doctors, nurses, security, cleaning] = await Promise.all([
        doctorApi.getAll(),
        nurseApi.getAll(),
        securityApi.getAll(),
        cleaningApi.getAll(),
      ]);

      setData({
        doctors: Array.isArray(doctors) ? doctors : [],
        nurses: Array.isArray(nurses) ? nurses : [],
        security: Array.isArray(security) ? security : [],
        cleaning: Array.isArray(cleaning) ? cleaning : [],
      });
      setLastUpdated(new Date().toLocaleString());
    } catch (error) {
      showToast(error.message || "Failed to load backup data", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();

    const unsubscribe = navigation?.addListener?.("focus", () => {
      loadData(true);
    });

    return unsubscribe;
  }, [navigation]);

  const totalCount =
    data.doctors.length +
    data.nurses.length +
    data.security.length +
    data.cleaning.length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} />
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
          <Text style={styles.screenTitle}>Backup Data</Text>
          <Text style={styles.screenSubtitle}>
            Live hospital staff snapshot from the backend
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Auto synced</Text>
        <Text style={styles.heroCount}>{totalCount}</Text>
        <Text style={styles.heroMeta}>
          Doctors, nurses, security, and cleaning records
        </Text>
        <Text style={styles.heroMeta}>
          Last updated: {lastUpdated || "Loading..."}
        </Text>
      </View>

      <View style={styles.summaryRow}>
        {SECTION_CONFIG.map((item) => (
          <SummaryCard
            key={item.key}
            label={item.title}
            value={String(data[item.key].length)}
            icon={item.icon}
            color={item.color}
          />
        ))}
      </View>

      {loading ? (
        <Card style={styles.loadingCard}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading backup data...</Text>
        </Card>
      ) : (
        SECTION_CONFIG.map((section) => (
          <View key={section.key}>
            <SectionHeader
              title={`${section.icon} ${section.title} (${data[section.key].length})`}
            />
            <Card style={styles.sectionCard}>
              {data[section.key].length === 0 ? (
                <Text style={styles.emptyText}>
                  No {section.title.toLowerCase()} found
                </Text>
              ) : (
                data[section.key].map((item, index) => (
                  <View
                    key={String(item.id)}
                    style={[
                      styles.row,
                      index !== data[section.key].length - 1 && styles.rowDivider,
                    ]}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={styles.name}>
                        {item.name ||
                          [item.firstName, item.lastName].filter(Boolean).join(" ") ||
                          "Unnamed"}
                      </Text>
                      <Text style={styles.meta}>
                        {section.key === "doctors"
                          ? `${item.specialization || item.department || "Department N/A"} • ${item.mobile || "Mobile N/A"}`
                          : section.key === "nurses"
                            ? `${item.department || "Department N/A"} • ${item.wardName || "Ward N/A"}`
                            : section.key === "security"
                              ? `${item.employeeId || "Employee ID N/A"} • ${item.assignedGate || "Gate N/A"}`
                              : `${item.employeeId || "Employee ID N/A"} • ${item.assignedArea || "Area N/A"}`}
                      </Text>
                      <Text style={styles.meta}>
                        {section.key === "doctors"
                          ? item.qualification || item.designation || "Qualification N/A"
                          : item.shift || "Shift N/A"}
                      </Text>
                    </View>
                    <StatusBadge status={item.status || "Active"} />
                  </View>
                ))
              )}
            </Card>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function SummaryCard({ label, value, icon, color }) {
  return (
    <View style={[styles.summaryCard, { borderTopColor: color }]}>
      <Text style={styles.summaryIcon}>{icon}</Text>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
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
  heroLabel: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  heroCount: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 4,
  },
  heroMeta: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 18,
  },
  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  summaryCard: {
    width: "48%",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    borderTopWidth: 4,
    marginBottom: 8,
    ...Shadows.card,
  },
  summaryIcon: {
    fontSize: 18,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 6,
  },
  summaryLabel: {
    marginTop: 2,
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  loadingCard: {
    alignItems: "center",
    paddingVertical: 24,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  sectionCard: {
    paddingVertical: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  name: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  emptyText: {
    color: Colors.textSecondary,
    textAlign: "center",
    paddingVertical: 14,
    fontWeight: "600",
  },
});
