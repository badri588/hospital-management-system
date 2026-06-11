import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  RefreshControl,
  Alert,
  TextInput,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import {
  StatCard,
  SectionHeader,
  Card,
  StatusBadge,
  TableHeader,
  TableRow,
  FormModal,
  showToast,
} from "../../components/shared";
import {
  useAuth,
  hydrateFinanceUnlocks,
  hydrateFinanceConfigurations,
  isFinanceMpinConfiguredForAccount,
  isFinanceUnlockedForAccount,
  setFinanceMpinConfiguredForAccount,
} from "../../context/AuthContext";
import { financeApi, patientApi } from "../../services/api";
import { settingsApi } from "../../api/settingsApi";

const MODES = ["Cash", "Online", "UPI", "Card", "Insurance"];
const INCOME_SOURCES = [
  "OP Amount",
  "IPD / Inpatient",
  "OPD Consultation",
  "Pharmacy",
  "Lab / Diagnostics",
  "Surgery",
  "General Services",
];

const SOURCE_COLORS = [
  Colors.primary,
  Colors.teal,
  Colors.cyan,
  Colors.purple,
  Colors.warning,
  Colors.success,
];

const PERIOD_OPTIONS = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
];

export default function FinanceScreen({ navigation, route }) {
  const { user } = useAuth();
  const [billList, setBillList] = useState([]);
  const [patientList, setPatientList] = useState([]);
  const [summary, setSummary] = useState({
    todayRevenueDisplay: "₹0",
    todayCashDisplay: "₹0",
    monthlyRevenueDisplay: "₹0",
    pendingBillsDisplay: "₹0",
    pendingBillsCount: 0,
    insuranceClaimsDisplay: "₹0",
    insuranceClaimsCount: 0,
  });
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [incomeSources, setIncomeSources] = useState([]);
  const [reportData, setReportData] = useState({
    title: "All Payments",
    count: 0,
    totalAmountDisplay: "₹0",
    cashAmountDisplay: "₹0",
    bills: [],
  });
  const [showNewBill, setShowNewBill] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [financeMpinEnabled, setFinanceMpinEnabled] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [activePeriod, setActivePeriod] = useState("month");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [calendarTarget, setCalendarTarget] = useState("from");
  const [mpin, setMpin] = useState("");
  const [mpinError, setMpinError] = useState("");
  const [mpinLoading, setMpinLoading] = useState(false);
  const accountKey = String(
    user?.accountKey || user?.phone || user?.email || user?.id || "",
  ).trim();

  const patientNames = patientList
    .map((p) => {
      if (p.name) return p.name;
      return `${p.firstName || ""} ${p.lastName || ""}`.trim();
    })
    .filter(Boolean);

  const billFields = [
    {
      key: "patient",
      label: "Patient",
      required: true,
      type: "select",
      options: patientNames,
    },
    {
      key: "services",
      label: "Services",
      required: true,
      placeholder: "e.g. Consultation + ECG",
    },
    {
      key: "amount",
      label: "Amount (₹)",
      required: true,
      placeholder: "e.g. 2500",
      keyboardType: "numeric",
    },
    {
      key: "mode",
      label: "Payment Mode",
      required: true,
      type: "select",
      options: MODES,
    },
    {
      key: "incomeSource",
      label: "Income Source",
      required: true,
      type: "select",
      options: INCOME_SOURCES,
    },
  ];

  const formatAmount = (amount) => {
    const value = Number(amount || 0);
    return `₹${value.toLocaleString("en-IN")}`;
  };

  const formatBillDate = (bill) => {
    const raw = bill?.paidAt || bill?.createdAt;
    if (!raw) return "-";

    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN");
  };

  const formatCalendarDate = (value) => {
    if (!value) return "Select date";

    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return "Select date";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const startOfWeek = (date) => {
    const result = new Date(date);
    const day = result.getDay();
    const diff = result.getDate() - day + (day === 0 ? -6 : 1);
    result.setDate(diff);
    result.setHours(0, 0, 0, 0);
    return result;
  };

  const endOfWeek = (date) => {
    const result = startOfWeek(date);
    result.setDate(result.getDate() + 6);
    return result;
  };

  const applyPeriod = (period) => {
    setActivePeriod(period);
    setDateRange({ from: "", to: "" });
  };

  const applyQuickRange = (period) => {
    const now = new Date();
    let from = now;
    let to = now;

    if (period === "week") {
      from = startOfWeek(now);
      to = endOfWeek(now);
    } else if (period === "month") {
      from = new Date(now.getFullYear(), now.getMonth(), 1);
      to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    setActivePeriod(period);
    setDateRange({ from: toDateKey(from), to: toDateKey(to) });
  };

  const openCalendar = (target = "from") => {
    const base =
      dateRange.from || dateRange.to ? new Date(`${dateRange.from || dateRange.to}T00:00:00`) : new Date();
    setCalendarMonth(base);
    setCalendarTarget(target);
    setCalendarVisible(true);
  };

  const shiftCalendarMonth = (offset) => {
    setCalendarMonth((prev) => {
      return new Date(prev.getFullYear(), prev.getMonth() + offset, 1);
    });
  };

  const handleCalendarSelect = (key) => {
    if (calendarTarget === "from") {
      if (dateRange.to && key > dateRange.to) {
        setDateRange({ from: key, to: key });
      } else {
        setDateRange((prev) => ({ ...prev, from: key }));
      }
      setCalendarTarget("to");
      return;
    }

    if (dateRange.from && key < dateRange.from) {
      setDateRange({ from: key, to: dateRange.from });
    } else {
      setDateRange((prev) => ({ ...prev, to: key }));
    }
    setCalendarTarget("from");
  };

  const clearCustomRange = () => {
    setDateRange({ from: "", to: "" });
    setCalendarTarget("from");
  };

  const buildFinanceFilters = () => {
    if (dateRange.from && dateRange.to) {
      return { dateFrom: dateRange.from, dateTo: dateRange.to };
    }

    return { period: activePeriod };
  };

  const findPatientByName = (name) => {
    return patientList.find((p) => {
      const fullName =
        p.name || `${p.firstName || ""} ${p.lastName || ""}`.trim();
      return fullName === name;
    });
  };

  const loadFinanceGate = async () => {
    setInitializing(true);

    try {
      if (!accountKey) {
        setFinanceMpinEnabled(false);
        setIsUnlocked(false);
        return false;
      }

      await hydrateFinanceUnlocks();
      await hydrateFinanceConfigurations();
      const data = await settingsApi.getSettings();
      const enabled = Boolean(data?.financeMpinEnabled) || isFinanceMpinConfiguredForAccount(accountKey);
      setFinanceMpinEnabled(enabled);
      if (!enabled) {
        setIsUnlocked(false);
        return false;
      }

      const unlocked = isFinanceUnlockedForAccount(accountKey);
      setIsUnlocked(unlocked);
      return unlocked;
    } catch (error) {
      setFinanceMpinEnabled(false);
      setIsUnlocked(false);
      showToast(error.message || "Failed to check finance security", "error");
      return false;
    } finally {
      setInitializing(false);
    }
  };

  const refreshFinanceScreen = async (force = true) => {
    const canAccess = await loadFinanceGate();

    if (canAccess) {
      await loadFinanceData(buildFinanceFilters(), force);
    }
  };

  const loadFinanceData = async (
    filters = buildFinanceFilters(),
    force = false,
  ) => {
    if (!force && !isUnlocked) return;

    try {
      setLoadingData(true);

      const [summaryData, trendData, sourceData, billData, patientData, report] =
        await Promise.all([
          financeApi.getSummary(filters),
          financeApi.getRevenueTrend(filters),
          financeApi.getIncomeSources(filters),
          financeApi.getBills(filters),
          patientApi.getAll(),
          financeApi.getReport(filters),
        ]);

      setSummary({
        todayRevenueDisplay: summaryData?.todayRevenueDisplay || "₹0",
        todayCashDisplay: summaryData?.todayCashDisplay || "₹0",
        monthlyRevenueDisplay: summaryData?.monthlyRevenueDisplay || "₹0",
        pendingBillsDisplay: summaryData?.pendingBillsDisplay || "₹0",
        pendingBillsCount: summaryData?.pendingBillsCount || 0,
        insuranceClaimsDisplay: summaryData?.insuranceClaimsDisplay || "₹0",
        insuranceClaimsCount: summaryData?.insuranceClaimsCount || 0,
      });

      setRevenueTrend(Array.isArray(trendData) ? trendData : []);
      setIncomeSources(Array.isArray(sourceData) ? sourceData : []);
      setBillList(Array.isArray(billData) ? billData : []);
      setPatientList(Array.isArray(patientData) ? patientData : []);
      setReportData(
        report || {
          title: "All Payments",
          count: Array.isArray(billData) ? billData.length : 0,
          totalAmountDisplay: "₹0",
          cashAmountDisplay: "₹0",
          bills: Array.isArray(billData) ? billData : [],
        },
      );
    } catch (error) {
      showToast(error.message || "Failed to load finance data", "error");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (!accountKey) return;
    refreshFinanceScreen();
  }, [accountKey]);

  useEffect(() => {
    if (!accountKey) return undefined;

    const unsubscribe = navigation?.addListener?.("focus", () => {
      refreshFinanceScreen();
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, [navigation, accountKey, activePeriod, dateRange.from, dateRange.to]);

  useEffect(() => {
    if (!accountKey) return;

    if (route?.params?.refreshToken) {
      refreshFinanceScreen();
    }
  }, [route?.params?.refreshToken, accountKey, activePeriod, dateRange.from, dateRange.to]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (isUnlocked) {
      await loadFinanceData(buildFinanceFilters(), true);
    } else {
      await refreshFinanceScreen();
    }
    setRefreshing(false);
  };

  const handleNewBill = async (values) => {
    if (!values.patient || !values.amount) {
      showToast("Fill required fields", "error");
      return;
    }

    try {
      const selectedPatient = findPatientByName(values.patient);

      const savedBill = await financeApi.createBill({
        patientId: selectedPatient?.id || null,
        patient: values.patient,
        services: values.services || "General Services",
        amount: Number(values.amount) || 0,
        mode: values.mode || "Cash",
        status: "Pending",
        incomeSource: values.incomeSource || "General Services",
      });

      setShowNewBill(false);
      showToast(`Bill ${savedBill.billNo} created ✓`);
      await loadFinanceData(buildFinanceFilters(), true);
    } catch (error) {
      showToast(error.message || "Bill creation failed", "error");
    }
  };

  const markPaid = async (bill) => {
    try {
      const updatedBill = await financeApi.markPaid(bill.billNo);

      setBillList((prev) =>
        prev.map((item) =>
          item.billNo === updatedBill.billNo ? updatedBill : item,
        ),
      );

      setSelectedBill(null);
      showToast(`${bill.billNo} marked as paid ✓`);
      await loadFinanceData(buildFinanceFilters());
    } catch (error) {
      showToast(error.message || "Payment update failed", "error");
    }
  };

  const handleVerifyMpin = async () => {
    if (!/^\d{4}$/.test(mpin)) {
      setMpinError("Finance MPIN must be 4 digits");
      return;
    }

    try {
      setMpinLoading(true);
      setMpinError("");
      await settingsApi.verifyFinanceMpin({ mpin });
      setIsUnlocked(true);
      setFinanceMpinEnabled(true);
      await setFinanceMpinConfiguredForAccount(accountKey, true);
      setMpin("");
      await loadFinanceData(buildFinanceFilters(), true);
    } catch (error) {
      setMpinError(error.message || "Invalid Finance MPIN");
    } finally {
      setMpinLoading(false);
    }
  };

  const openPrintableReport = (report, singleBill = null) => {
    const html = buildFinanceReportHtml(report, singleBill);

    if (Platform.OS !== "web" || typeof window === "undefined") {
      Alert.alert(
        "Print / PDF",
        "Open the finance page on web to print or save the report as PDF.",
      );
      return;
    }

    const popup = window.open("", "_blank", "width=980,height=700");
    if (!popup) {
      showToast("Popup blocked by browser", "error");
      return;
    }

    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    setTimeout(() => {
      popup.focus();
      popup.print();
    }, 600);
  };

  const handlePrintReport = () => {
    openPrintableReport(reportData);
  };

  const handlePrintBill = (bill) => {
    openPrintableReport(
      {
        title: `Receipt for ${bill.billNo}`,
        period: activePeriod,
        count: 1,
        totalAmountDisplay: formatAmount(bill.amount),
        cashAmountDisplay:
          bill.mode === "Cash" ? formatAmount(bill.amount) : "₹0",
        bills: [bill],
      },
      bill,
    );
  };

  const handleCreateModalClose = () => setShowNewBill(false);

  const chartMax = Math.max(
    1,
    ...revenueTrend.map((item) => Number(item.value || 0)),
  );

  if (initializing) {
    return (
      <View style={[styles.lockScreen, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.lockSub}>Preparing finance access...</Text>
      </View>
    );
  }

  if (!accountKey) {
    return (
      <View style={[styles.lockScreen, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.lockSub}>Loading account information...</Text>
      </View>
    );
  }

  if (!isUnlocked && financeMpinEnabled) {
    return (
      <View style={styles.lockScreen}>
        <View style={[styles.lockCard, Shadows.card]}>
          <Text style={styles.lockTitle}>Finance MPIN Required</Text>
          <Text style={styles.lockSub}>
            Enter the 4 digit MPIN created in Settings to open the Finance page.
          </Text>

          <TextInput
            style={styles.lockInput}
            value={mpin}
            onChangeText={(value) =>
              setMpin(value.replace(/[^0-9]/g, "").slice(0, 4))
            }
            keyboardType="numeric"
            secureTextEntry
            maxLength={4}
            placeholder="----"
            placeholderTextColor={Colors.textSecondary}
          />

          {!!mpinError && <Text style={styles.lockError}>{mpinError}</Text>}

          <TouchableOpacity
            style={styles.lockBtn}
            onPress={handleVerifyMpin}
            disabled={mpinLoading}
          >
            {mpinLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.lockBtnText}>Unlock Finance</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!financeMpinEnabled) {
    return (
      <View style={styles.lockScreen}>
        <View style={[styles.lockCard, Shadows.card]}>
          <Text style={styles.lockTitle}>Finance MPIN Not Set</Text>
          <Text style={styles.lockSub}>
            Create or update the 4 digit MPIN in Settings first, then come back
            here to verify it and open Finance.
          </Text>

          <TouchableOpacity
            style={styles.lockBtn}
            onPress={() => navigation.navigate("Settings")}
          >
            <Text style={styles.lockBtnText}>Go to Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.lockBtn, { marginTop: 10, backgroundColor: "#EEF4FF" }]}
            onPress={loadFinanceGate}
          >
            <Text style={[styles.lockBtnText, { color: Colors.primary }]}>Refresh Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.statsRow}>
        <StatCard
          label="Today's Revenue"
          value={summary.todayRevenueDisplay}
          sub="Live"
          icon="💰"
          color={Colors.success}
        />
        <StatCard
          label="Monthly Revenue"
          value={summary.monthlyRevenueDisplay}
          sub="Live"
          icon="📈"
          color={Colors.primary}
        />
      </View>

      <View style={[styles.statsRow, { marginTop: 8 }]}>
        <StatCard
          label="Pending Bills"
          value={summary.pendingBillsDisplay}
          sub={`${summary.pendingBillsCount} bills`}
          icon="⏳"
          color={Colors.warning}
        />
        <StatCard
          label="Insurance Claims"
          value={summary.insuranceClaimsDisplay}
          sub={`${summary.insuranceClaimsCount} pending`}
          icon="🏦"
          color={Colors.purple}
        />
      </View>

      <View style={[styles.statsRow, { marginTop: 8 }]}>
        <StatCard
          label="Cash Collected Today"
          value={summary.todayCashDisplay}
          sub="End of day cash"
          icon="💵"
          color={Colors.success}
        />
      </View>

      <SectionHeader title="Payment Period" />
      <Card>
        <Text style={styles.periodHint}>
          Select a quick period or choose exact dates from the calendar.
        </Text>
        <View style={styles.periodRow}>
          {PERIOD_OPTIONS.map((option) => {
            const active = activePeriod === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                style={[styles.periodChip, active && styles.periodChipActive]}
                onPress={() => applyPeriod(option.key)}
              >
                <Text
                  style={[
                    styles.periodChipText,
                    active && styles.periodChipTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.rangeRow}>
          <TouchableOpacity style={styles.rangeBtn} onPress={() => openCalendar("from")}>
            <Text style={styles.rangeBtnLabel}>Start</Text>
            <Text style={styles.rangeBtnValue}>
              {formatCalendarDate(dateRange.from)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.rangeBtn} onPress={() => openCalendar("to")}>
            <Text style={styles.rangeBtnLabel}>End</Text>
            <Text style={styles.rangeBtnValue}>
              {formatCalendarDate(dateRange.to)}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rangeActions}>
          <TouchableOpacity
            style={styles.rangeActionBtn}
            onPress={() => applyQuickRange("day")}
          >
            <Text style={styles.rangeActionText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rangeActionBtn}
            onPress={() => applyQuickRange("week")}
          >
            <Text style={styles.rangeActionText}>This Week</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rangeActionBtn}
            onPress={() => applyQuickRange("month")}
          >
            <Text style={styles.rangeActionText}>This Month</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.rangeActionBtn, styles.rangeActionBtnGhost]}
            onPress={clearCustomRange}
          >
            <Text style={styles.rangeActionTextGhost}>Clear</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <SectionHeader
        title={
          dateRange.from && dateRange.to
            ? "Payment Report (Custom Range)"
            : reportData.title || "Payment Report"
        }
      />
      <Card>
        <View style={styles.reportTop}>
          <View style={styles.reportMetric}>
            <Text style={styles.reportLabel}>Bills</Text>
            <Text style={styles.reportValue}>{reportData.count || 0}</Text>
          </View>
          <View style={styles.reportMetric}>
            <Text style={styles.reportLabel}>Total</Text>
            <Text style={styles.reportValue}>
              {reportData.totalAmountDisplay || "₹0"}
            </Text>
          </View>
          <View style={styles.reportMetric}>
            <Text style={styles.reportLabel}>Cash</Text>
            <Text style={styles.reportValue}>
              {reportData.cashAmountDisplay || "₹0"}
            </Text>
          </View>
        </View>

        <View style={styles.reportActions}>
          <TouchableOpacity style={styles.reportBtn} onPress={handlePrintReport}>
            <Text style={styles.reportBtnText}>Print / Save PDF</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <SectionHeader title="Monthly Revenue Trend" />
      <Card>
        {revenueTrend.length === 0 ? (
          <Text style={styles.emptyText}>No revenue data found</Text>
        ) : (
          <View style={styles.chartWrap}>
            {revenueTrend.map((item) => {
              const value = Number(item.value || 0);
              const height = Math.round((value / chartMax) * 100);

              return (
                <View key={item.month} style={styles.barCol}>
                  <Text style={styles.barValue}>
                    {item.amountDisplay || `₹${value}L`}
                  </Text>
                  <View style={styles.barBg}>
                    <View style={[styles.bar, { height: `${height}%` }]} />
                  </View>
                  <Text style={styles.barMonth}>{item.month}</Text>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <SectionHeader title="Income Sources" />
      <Card>
        {incomeSources.length === 0 ? (
          <Text style={styles.emptyText}>No income source data found</Text>
        ) : (
          incomeSources.map((src, index) => {
            const color = SOURCE_COLORS[index % SOURCE_COLORS.length];
            const pct = Number(src.pct || 0);

            return (
              <View key={src.label} style={styles.incomeRow}>
                <Text style={styles.incomeLabel}>{src.label}</Text>
                <View style={styles.incomeBarWrap}>
                  <View
                    style={[
                      styles.incomeBar,
                      {
                        width: `${pct}%`,
                        backgroundColor: color,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.incomePct, { color }]}>{pct}%</Text>
              </View>
            );
          })
        )}
      </Card>

      <SectionHeader
        title={
          dateRange.from && dateRange.to
            ? `Bills (${formatCalendarDate(dateRange.from)} - ${formatCalendarDate(dateRange.to)})`
            : `Bills (${activePeriod})`
        }
        action="+ New Bill"
        onAction={() => setShowNewBill(true)}
      />

      <Card>
        <TableHeader
          columns={["Bill No.", "Patient", "Amount", "Date", "Status"]}
          widths={[58, 74, 62, 64, 62]}
        />

        {loadingData && billList.length === 0 ? (
          <Text style={styles.emptyText}>Loading bills...</Text>
        ) : billList.length === 0 ? (
          <Text style={styles.emptyText}>No bills found for this period</Text>
        ) : (
          billList.map((bill) => (
            <TableRow
              key={bill.billNo}
              columns={["Bill No.", "Patient", "Amount", "Date", "Status"]}
              widths={[58, 74, 62, 64, 62]}
              data={[
                bill.billNo,
                bill.patient,
                formatAmount(bill.amount),
                formatBillDate(bill),
                <StatusBadge key={bill.billNo} status={bill.status} />,
              ]}
              onPress={() => setSelectedBill(bill)}
            />
          ))
        )}
      </Card>

      <View style={{ height: 30 }} />

      <Modal
        visible={!!selectedBill}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedBill(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedBill && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>{selectedBill.billNo}</Text>
                  <TouchableOpacity onPress={() => setSelectedBill(null)}>
                    <Text style={{ fontSize: 18, color: Colors.textSecondary }}>
                      ✕
                    </Text>
                  </TouchableOpacity>
                </View>

                <StatusBadge status={selectedBill.status} />
                <View style={{ height: 12 }} />

                <BillRow label="Patient" value={selectedBill.patient} />
                <BillRow label="Services" value={selectedBill.services} />
                <BillRow label="Amount" value={formatAmount(selectedBill.amount)} />
                <BillRow label="Mode" value={selectedBill.mode} />
                <BillRow
                  label="Income Source"
                  value={selectedBill.incomeSource || "General Services"}
                />

                <View style={{ marginTop: 20, gap: 10 }}>
                  {selectedBill.status === "Pending" && (
                    <TouchableOpacity
                      style={[
                        styles.actionBtn,
                        { backgroundColor: Colors.success },
                      ]}
                      onPress={() => markPaid(selectedBill)}
                    >
                      <Text style={styles.actionBtnText}>Mark as Paid</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: Colors.primary }]}
                    onPress={() => handlePrintBill(selectedBill)}
                  >
                    <Text style={styles.actionBtnText}>Print / Save PDF</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <DateRangeCalendarModal
        visible={calendarVisible}
        monthDate={calendarMonth}
        selectedFrom={dateRange.from}
        selectedTo={dateRange.to}
        target={calendarTarget}
        onClose={() => setCalendarVisible(false)}
        onPrev={() => shiftCalendarMonth(-1)}
        onNext={() => shiftCalendarMonth(1)}
        onSelectDate={handleCalendarSelect}
      />

      <FormModal
        visible={showNewBill}
        title="Create New Bill"
        fields={billFields}
        onSubmit={handleNewBill}
        onClose={handleCreateModalClose}
        submitLabel="Create Bill"
        submitColor={Colors.purple}
      />
    </ScrollView>
  );
}

function buildFinanceReportHtml(report, singleBill = null) {
  const bills = singleBill ? [singleBill] : report?.bills || [];
  const rows = bills
    .map((bill, index) => {
      const rawDate = bill?.paidAt || bill?.createdAt || "";
      const rowDate = rawDate ? new Date(rawDate).toLocaleString("en-IN") : "-";

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${bill?.billNo || "-"}</td>
          <td>${bill?.patient || "-"}</td>
          <td>${bill?.services || "-"}</td>
          <td>${bill?.mode || "-"}</td>
          <td>${bill?.status || "-"}</td>
          <td>${bill?.amount != null ? `₹${Number(bill.amount).toLocaleString("en-IN")}` : "-"}</td>
          <td>${rowDate}</td>
        </tr>
      `;
    })
    .join("");

  const title = report?.title || "Payment Report";

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 24px; color: #111; }
          h1 { margin: 0 0 8px; }
          .meta { margin-bottom: 18px; color: #444; }
          .summary { display: flex; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
          .box { border: 1px solid #ddd; padding: 12px; border-radius: 8px; min-width: 120px; }
          .box label { display: block; font-size: 12px; color: #666; margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; vertical-align: top; }
          th { background: #f3f4f6; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="meta">Generated from MediCore HMS Finance module</div>
        <div class="summary">
          <div class="box"><label>Count</label><strong>${report?.count || bills.length}</strong></div>
          <div class="box"><label>Total</label><strong>${report?.totalAmountDisplay || "₹0"}</strong></div>
          <div class="box"><label>Cash</label><strong>${report?.cashAmountDisplay || "₹0"}</strong></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Bill No.</th>
              <th>Patient</th>
              <th>Services</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${rows || "<tr><td colspan='8'>No bills found</td></tr>"}
          </tbody>
        </table>
      </body>
    </html>
  `;
}

function BillRow({ label, value }) {
  return (
    <View style={styles.billRow}>
      <Text style={styles.billLabel}>{label}</Text>
      <Text style={styles.billValue}>{value}</Text>
    </View>
  );
}

function DateRangeCalendarModal({
  visible,
  monthDate,
  selectedFrom,
  selectedTo,
  target,
  onClose,
  onPrev,
  onNext,
  onSelectDate,
}) {
  if (!visible) {
    return null;
  }

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const sameKey = (date, value) => {
    if (!date || !value) return false;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return key === value;
  };

  const inRange = (date) => {
    if (!date || !selectedFrom || !selectedTo) return false;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return key >= selectedFrom && key <= selectedTo;
  };

  const monthLabel = monthDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.calendarOverlay}>
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={onPrev}>
              <Text style={styles.calendarNav}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.calendarTitle}>{monthLabel}</Text>
            <TouchableOpacity onPress={onNext}>
              <Text style={styles.calendarNav}>›</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.calendarHint}>
            Pick {target === "from" ? "start" : "end"} date. Selected range:{" "}
            {selectedFrom ? selectedFrom : "none"} to {selectedTo ? selectedTo : "none"}
          </Text>

          <View style={styles.calendarWeekdays}>
            {["M", "T", "W", "T", "F", "S", "S"].map((day) => (
              <Text key={day} style={styles.calendarWeekday}>
                {day}
              </Text>
            ))}
          </View>

          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.calendarWeek}>
              {week.map((date, dayIndex) => {
                const key = date
                  ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
                  : null;
                const selected = date
                  ? sameKey(date, selectedFrom) || sameKey(date, selectedTo)
                  : false;
                const range = inRange(date);

                return (
                  <TouchableOpacity
                    key={`${weekIndex}-${dayIndex}`}
                    style={[
                      styles.calendarDay,
                      !date && styles.calendarDayEmpty,
                      range && styles.calendarDayRange,
                      selected && styles.calendarDaySelected,
                    ]}
                    disabled={!date}
                    onPress={() => date && onSelectDate(key)}
                  >
                    <Text
                      style={[
                        styles.calendarDayText,
                        selected && styles.calendarDayTextSelected,
                      ]}
                    >
                      {date ? date.getDate() : ""}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={styles.calendarActions}>
            <TouchableOpacity style={styles.calendarBtnGhost} onPress={onClose}>
              <Text style={styles.calendarBtnGhostText}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.calendarBtn}
              onPress={onClose}
            >
              <Text style={styles.calendarBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  lockScreen: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    padding: 16,
  },
  lockCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 18,
  },
  lockTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: Colors.textPrimary,
  },
  lockSub: {
    marginTop: 6,
    marginBottom: 14,
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  lockInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
    letterSpacing: 4,
    textAlign: "center",
  },
  lockError: {
    marginTop: 10,
    color: Colors.danger,
    fontWeight: "700",
  },
  lockBtn: {
    marginTop: 14,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  lockBtnText: {
    color: "#fff",
    fontWeight: "900",
  },
  statsRow: {
    flexDirection: "row",
  },
  periodHint: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginBottom: 10,
  },
  periodRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  periodChip: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#EEF2FF",
  },
  periodChipActive: {
    backgroundColor: Colors.primary,
  },
  periodChipText: {
    fontSize: 13,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  periodChipTextActive: {
    color: "#fff",
  },
  rangeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  rangeBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  rangeBtnLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "800",
    marginBottom: 4,
  },
  rangeBtnValue: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "800",
  },
  rangeActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  rangeActionBtn: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  rangeActionBtnGhost: {
    backgroundColor: "#F3F4F6",
  },
  rangeActionText: {
    color: Colors.primaryDark,
    fontSize: 12,
    fontWeight: "800",
  },
  rangeActionTextGhost: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "800",
  },
  calendarOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 16,
  },
  calendarCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  calendarNav: {
    fontSize: 28,
    color: Colors.primary,
    fontWeight: "900",
    width: 32,
    textAlign: "center",
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: Colors.textPrimary,
  },
  calendarHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  calendarWeekdays: {
    flexDirection: "row",
    marginBottom: 8,
  },
  calendarWeekday: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "800",
    color: Colors.textSecondary,
  },
  calendarWeek: {
    flexDirection: "row",
    marginBottom: 6,
  },
  calendarDay: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
    backgroundColor: "#F8FAFF",
  },
  calendarDayEmpty: {
    backgroundColor: "transparent",
  },
  calendarDayRange: {
    backgroundColor: "#E0F2FE",
  },
  calendarDaySelected: {
    backgroundColor: Colors.primary,
  },
  calendarDayText: {
    fontSize: 13,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  calendarDayTextSelected: {
    color: "#fff",
  },
  calendarActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  calendarBtnGhost: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    paddingVertical: 12,
    alignItems: "center",
  },
  calendarBtnGhostText: {
    fontWeight: "900",
    color: Colors.textSecondary,
  },
  calendarBtn: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    alignItems: "center",
  },
  calendarBtnText: {
    fontWeight: "900",
    color: "#fff",
  },
  reportTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  reportMetric: {
    flex: 1,
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reportLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
    fontWeight: "700",
  },
  reportValue: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "900",
  },
  reportActions: {
    marginTop: 12,
  },
  reportBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  reportBtnText: {
    color: "#fff",
    fontWeight: "900",
  },
  chartWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 130,
    justifyContent: "space-between",
  },
  barCol: {
    alignItems: "center",
    flex: 1,
  },
  barValue: {
    fontSize: 9,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  barBg: {
    width: 22,
    height: 100,
    backgroundColor: "#EEF2FF",
    borderRadius: 6,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    backgroundColor: Colors.primary,
    borderRadius: 6,
  },
  barMonth: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: "600",
  },
  incomeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 6,
  },
  incomeLabel: {
    width: 115,
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  incomeBarWrap: {
    flex: 1,
    height: 10,
    backgroundColor: "#EEF2FF",
    borderRadius: 5,
    overflow: "hidden",
  },
  incomeBar: {
    height: 10,
    borderRadius: 5,
  },
  incomePct: {
    width: 38,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "700",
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
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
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
  emptyText: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontWeight: "700",
    paddingVertical: 14,
  },
  billRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  billLabel: {
    width: 90,
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  billValue: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "700",
  },
});
