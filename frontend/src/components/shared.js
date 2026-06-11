import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { Colors, Shadows } from "../theme";
import { useAuth } from "../context/AuthContext";

function useThemePalette() {
  const { themeMode } = useAuth() || {};
  const isDark = themeMode === "dark";

  return {
    isDark,
    screenBg: isDark ? "#081125" : Colors.background,
    cardBg: isDark ? "#111B33" : Colors.white,
    cardAlt: isDark ? "#16213D" : "#F7F9FF",
    textPrimary: isDark ? "#F4F7FF" : Colors.textPrimary,
    textSecondary: isDark ? "#B6C2E2" : Colors.textSecondary,
    border: isDark ? "#24314F" : Colors.border,
    chipBg: isDark ? "#16213D" : "#F0F4FF",
    tableHeaderBg: isDark ? "#16213D" : "#F0F4FF",
    tableRowBg: isDark ? "#111B33" : Colors.white,
    shadowColor: isDark ? "#000" : "#1A3DBF",
  };
}

// ── Toast Notification ────────────────────────────────────────
let _showToast = null;
export function registerToast(fn) {
  _showToast = fn;
}
export function showToast(msg, type = "success") {
  _showToast && _showToast(msg, type);
}

export function ToastProvider({ children }) {
  const theme = useThemePalette();
  const [toast, setToast] = useState(null);
  registerToast((msg, type) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  });
  return (
    <View style={{ flex: 1 }}>
      {children}
      {toast && (
        <View
          style={[
            toastStyles.wrap,
            {
              backgroundColor:
                toast.type === "error" ? Colors.danger : Colors.success,
              shadowColor: theme.shadowColor,
            },
          ]}
        >
          <Text style={toastStyles.text}>{toast.msg}</Text>
        </View>
      )}
    </View>
  );
}
const toastStyles = StyleSheet.create({
  wrap: {
    position: "absolute",
    bottom: 40,
    left: 24,
    right: 24,
    borderRadius: 12,
    padding: 14,
    zIndex: 9999,
  },
  text: { color: "#fff", fontWeight: "700", fontSize: 14, textAlign: "center" },
});

// ── Confirm Dialog ────────────────────────────────────────────
export function ConfirmDialog({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = "Confirm",
  confirmColor = Colors.danger,
}) {
  const theme = useThemePalette();
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={dlgStyles.overlay}>
        <View
          style={[
            dlgStyles.box,
            { backgroundColor: theme.cardBg, borderColor: theme.border },
          ]}
        >
          <Text style={[dlgStyles.title, { color: theme.textPrimary }]}>
            {title}
          </Text>
          <Text style={[dlgStyles.msg, { color: theme.textSecondary }]}>
            {message}
          </Text>
          <View style={dlgStyles.row}>
            <TouchableOpacity
              style={[dlgStyles.cancelBtn, { backgroundColor: theme.chipBg }]}
              onPress={onCancel}
            >
              <Text style={[dlgStyles.cancelText, { color: theme.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[dlgStyles.confirmBtn, { backgroundColor: confirmColor }]}
              onPress={onConfirm}
            >
              <Text style={dlgStyles.confirmText}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const dlgStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 24,
    width: "85%",
    maxWidth: 360,
    borderWidth: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  msg: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
    lineHeight: 20,
  },
  row: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  cancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.border,
  },
  cancelText: { fontWeight: "700", color: Colors.textSecondary },
  confirmBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  confirmText: { fontWeight: "700", color: "#fff" },
});

// ── Generic Form Modal ────────────────────────────────────────
export function FormModal({
  visible,
  title,
  fields,
  onSubmit,
  onClose,
  submitLabel = "Save",
  submitColor,
}) {
  const [values, setValues] = useState({});
  const set = (k, v) => setValues((prev) => ({ ...prev, [k]: v }));
  const theme = useThemePalette();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={fmStyles.overlay}>
        <View
          style={[
            fmStyles.sheet,
            { backgroundColor: theme.cardBg, borderColor: theme.border },
          ]}
        >
          <View style={fmStyles.header}>
            <Text style={[fmStyles.title, { color: theme.textPrimary }]}>
              {title}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[fmStyles.close, { color: theme.textSecondary }]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {fields.map((f) => (
              <View key={f.key} style={fmStyles.field}>
                <Text style={[fmStyles.label, { color: theme.textPrimary }]}>
                  {f.label}
                  {f.required && (
                    <Text style={{ color: Colors.danger }}> *</Text>
                  )}
                </Text>
                {f.type === "select" ? (
                  <View style={fmStyles.selectWrap}>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                    >
                      {f.options.map((opt) => (
                        <TouchableOpacity
                          key={opt}
                          onPress={() => set(f.key, opt)}
                          style={[
                            fmStyles.chip,
                            { backgroundColor: theme.chipBg, borderColor: theme.border },
                            values[f.key] === opt && fmStyles.chipActive,
                          ]}
                        >
                          <Text
                            style={[
                              fmStyles.chipText,
                              values[f.key] === opt && fmStyles.chipTextActive,
                            ]}
                          >
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                ) : (
                  <TextInput
                    style={[
                      fmStyles.input,
                      {
                        backgroundColor: theme.isDark ? "#0C1530" : "#F8FAFF",
                        color: theme.textPrimary,
                        borderColor: theme.border,
                      },
                    ]}
                    placeholder={f.placeholder || f.label}
                    value={values[f.key] || ""}
                    onChangeText={(v) => set(f.key, v)}
                    keyboardType={f.keyboardType || "default"}
                    multiline={f.multiline}
                    numberOfLines={f.multiline ? 3 : 1}
                    placeholderTextColor="#90A4AE"
                  />
                )}
              </View>
            ))}
            <TouchableOpacity
              style={[
                fmStyles.submitBtn,
                { backgroundColor: submitColor || Colors.primary },
              ]}
              onPress={() => {
                onSubmit(values);
                setValues({});
              }}
            >
              <Text style={fmStyles.submitText}>{submitLabel}</Text>
            </TouchableOpacity>
            <View style={{ height: 30 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const fmStyles = StyleSheet.create({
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
    maxHeight: "90%",
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  title: { fontSize: 18, fontWeight: "800", color: Colors.textPrimary },
  close: { fontSize: 18, color: Colors.textSecondary },
  field: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
  },
  selectWrap: { flexDirection: "row" },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F4FF",
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  submitBtn: {
    borderRadius: 14,
    padding: 15,
    alignItems: "center",
    marginTop: 8,
  },
  submitText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});

// ── Stat Card ────────────────────────────────────────────────
export function StatCard({ label, value, sub, color, icon }) {
  const theme = useThemePalette();
  return (
    <View
      style={[
        styles.statCard,
        {
          borderLeftColor: color || Colors.primary,
          backgroundColor: theme.cardBg,
        },
      ]}
    >
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color: color || Colors.primary }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
        {label}
      </Text>
      {sub ? <Text style={[styles.statSub, { color: theme.textSecondary }]}>{sub}</Text> : null}
    </View>
  );
}

// ── Status Badge ─────────────────────────────────────────────
export function StatusBadge({ status }) {
  const theme = useThemePalette();
  const cfg = {
    Stable: { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    Active: { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    "In Stock": { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    Paid: { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    Cleaned: { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    "Result Ready": { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    Confirmed: { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    "In Progress": { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    Pending: { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    Processing: { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    Cancelled: { bg: theme.isDark ? "#3A1111" : "#FFEBEE", text: Colors.danger },
    Success: { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    Fail: { bg: theme.isDark ? "#3A1111" : "#FFEBEE", text: Colors.danger },
    "Low Stock": { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    Expiring: { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    Critical: { bg: theme.isDark ? "#3A1111" : "#FFEBEE", text: Colors.danger },
    "Off Duty": { bg: theme.isDark ? "#3A1111" : "#FFEBEE", text: Colors.danger },
    Off: { bg: theme.isDark ? "#251334" : "#F3E5F5", text: Colors.purple },
    "On Duty": { bg: theme.isDark ? "#12351F" : "#E8F5E9", text: Colors.success },
    Ward: { bg: theme.isDark ? "#0E2E33" : "#E0F7FA", text: Colors.teal },
    "In Ward": { bg: theme.isDark ? "#0E2E33" : "#E0F7FA", text: Colors.teal },
    "Operation Theater": { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    "In OT": { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    OT: { bg: theme.isDark ? "#3A2A08" : "#FFF3E0", text: Colors.warning },
    Completed: { bg: theme.isDark ? "#0E2E33" : "#E0F7FA", text: Colors.teal },
    Dispensed: { bg: theme.isDark ? "#0E2E33" : "#E0F7FA", text: Colors.teal },
    STAT: { bg: theme.isDark ? "#3A1111" : "#FFEBEE", text: Colors.danger },
    Routine: { bg: theme.isDark ? "#132A44" : "#E3F2FD", text: Colors.primary },
    Discharged: { bg: theme.isDark ? "#251334" : "#F3E5F5", text: Colors.purple },
  };
  const s = cfg[status] || { bg: theme.isDark ? "#1A2340" : "#F5F5F5", text: theme.textSecondary };
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.text }]}>{status}</Text>
    </View>
  );
}

export function DutyBadge({ status, startTime, endTime }) {
  const theme = useThemePalette();
  const [, forceTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      forceTick((value) => value + 1);
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const activeNow = isWithinDutyWindow(startTime, endTime);
  const normalizedStatus = String(status || "").trim().toLowerCase();
  const isExplicitOffDuty =
    normalizedStatus.includes("off") ||
    normalizedStatus.includes("inactive") ||
    normalizedStatus.includes("leave");
  const hasValidSchedule = Boolean(parseDutyTime(startTime) && parseDutyTime(endTime));
  const isActive = hasValidSchedule ? activeNow && !isExplicitOffDuty : !isExplicitOffDuty;

  const palette = isActive
    ? {
        bg: theme.isDark ? "#12351F" : "#E8F5E9",
        text: Colors.success,
        dot: Colors.success,
        label: "Active",
      }
    : {
        bg: theme.isDark ? "#3A1111" : "#FFEBEE",
        text: Colors.danger,
        dot: Colors.danger,
        label: "Inactive",
      };

  return (
    <View style={[styles.dutyBadge, { backgroundColor: palette.bg }]}>
      <View style={[styles.dutyDot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.dutyBadgeText, { color: palette.text }]}>
        {palette.label}
      </Text>
    </View>
  );
}

function isWithinDutyWindow(startTime, endTime) {
  const start = parseDutyTime(startTime);
  const end = parseDutyTime(endTime);
  if (!start || !end) {
    return false;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = start.hours * 60 + start.minutes;
  const endMinutes = end.hours * 60 + end.minutes;

  if (startMinutes === endMinutes) {
    return true;
  }

  if (endMinutes < startMinutes) {
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }

  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}

function parseDutyTime(value) {
  if (!value) return null;

  const normalized = String(value).trim().toUpperCase();
  const match = normalized.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/);
  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const suffix = match[3];

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }

  if (suffix === "AM") {
    if (hours === 12) hours = 0;
  } else if (suffix === "PM") {
    if (hours !== 12) hours += 12;
  }

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }

  return { hours, minutes };
}

// ── Section Header ───────────────────────────────────────────
export function SectionHeader({ title, action, onAction }) {
  const theme = useThemePalette();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
        {title}
      </Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text
            style={[
              styles.sectionAction,
              { color: theme.isDark ? "#6EA8FF" : Colors.primary },
            ]}
          >
            {action}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Card Container ───────────────────────────────────────────
export function Card({ children, style }) {
  const theme = useThemePalette();
  return (
    <View style={[styles.card, { backgroundColor: theme.cardBg }, style]}>
      {children}
    </View>
  );
}

// ── Table Row ────────────────────────────────────────────────
export function TableRow({ columns, data, widths, onPress }) {
  const theme = useThemePalette();
  return (
    <TouchableOpacity
      style={[
        styles.tableRow,
        { backgroundColor: theme.tableRowBg, borderColor: theme.border },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      {columns.map((col, i) => (
        <View key={i} style={{ width: widths?.[i] || 80, paddingRight: 4 }}>
          {React.isValidElement(data[i]) ? (
            data[i]
          ) : (
            <Text style={styles.tableCell} numberOfLines={1}>
              {data[i]}
            </Text>
          )}
        </View>
      ))}
    </TouchableOpacity>
  );
}

export function TableHeader({ columns, widths }) {
  const theme = useThemePalette();
  return (
    <View
      style={[
        styles.tableRow,
        styles.tableHeader,
        { backgroundColor: theme.tableHeaderBg, borderColor: theme.border },
      ]}
    >
      {columns.map((col, i) => (
        <View key={i} style={{ width: widths?.[i] || 80, paddingRight: 4 }}>
          <Text style={[styles.tableHeaderText, { color: theme.textSecondary }]}>
            {col}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ── Progress Bar ─────────────────────────────────────────────
export function ProgressBar({ value, max, color }) {
  const pct = Math.round((value / max) * 100);
  const barColor =
    pct >= 90 ? Colors.danger : pct >= 70 ? Colors.warning : Colors.success;
  return (
    <View style={styles.progressWrap}>
      <View
        style={[
          styles.progressBar,
          { width: `${pct}%`, backgroundColor: color || barColor },
        ]}
      />
    </View>
  );
}

// ── Quick Action Button ───────────────────────────────────────
export function QuickAction({ label, icon, color, onPress }) {
  const theme = useThemePalette();
  return (
    <TouchableOpacity
      style={[
        styles.quickAction,
        { backgroundColor: color || Colors.primary, shadowColor: theme.shadowColor },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Empty State ───────────────────────────────────────────────
export function EmptyState({ icon, message }) {
  const theme = useThemePalette();
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon || "🔍"}</Text>
      <Text style={[styles.emptyMsg, { color: theme.textSecondary }]}>
        {message || "No data found"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    flex: 1,
    marginHorizontal: 4,
    borderLeftWidth: 4,
    ...Shadows.card,
  },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: "800", marginBottom: 2 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: "600" },
  statSub: { fontSize: 10, color: Colors.success, marginTop: 2 },

  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  dutyBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  dutyDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  dutyBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 18,
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: Colors.textPrimary },
  sectionAction: { fontSize: 13, color: Colors.primary, fontWeight: "600" },

  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    ...Shadows.card,
  },

  tableRow: {
    flexDirection: "row",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  tableHeader: { backgroundColor: "#F0F4FF" },
  tableHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
  },
  tableCell: { fontSize: 13, color: Colors.textPrimary },

  progressWrap: {
    height: 8,
    backgroundColor: "#E3E8F0",
    borderRadius: 4,
    overflow: "hidden",
    flex: 1,
  },
  progressBar: { height: 8, borderRadius: 4 },

  quickAction: {
    width: 96,
    minHeight: 96,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 14,
    marginRight: 10,
  },
  quickIcon: {
    fontSize: 24,
    lineHeight: 28,
    marginBottom: 6,
    textAlign: "center",
  },
  quickLabel: {
    fontSize: 11,
    lineHeight: 14,
    color: Colors.white,
    fontWeight: "700",
    textAlign: "center",
  },

  emptyState: { alignItems: "center", paddingVertical: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyMsg: { fontSize: 14, color: Colors.textSecondary, fontWeight: "600" },
});
