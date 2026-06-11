import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  RefreshControl,
} from 'react-native';
import { Colors, Shadows } from '../../theme';
import {
  StatCard,
  SectionHeader,
  Card,
  StatusBadge,
  showToast,
} from '../../components/shared';
import { labApi } from '../../services/api';

export default function LabScreen({ navigation }) {
  const [testList, setTestList] = useState([]);
  const [filter, setFilter] = useState('All');
  const [selectedTest, setSelectedTest] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const filters = ['All', 'STAT', 'Routine', 'Result Ready', 'Processing', 'Pending', 'Completed'];

  const loadOrders = async () => {
    try {
      const data = await labApi.getOrders();
      setTestList(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast(error.message || 'Failed to load lab orders', 'error');
    }
  };

  useEffect(() => {
    loadOrders();

    const unsubscribe = navigation.addListener('focus', () => {
      loadOrders();
    });

    return unsubscribe;
  }, [navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const filtered = testList.filter((t) =>
    filter === 'All' || t.status === filter || t.priority === filter
  );

  const updateStatus = async (test, status) => {
    try {
      await labApi.updateOrderStatus(test.id, status);
      showToast(`Status updated to ${status}`);
      setSelectedTest(null);
      loadOrders();
    } catch (error) {
      showToast(error.message || 'Status update failed', 'error');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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
          <Text style={styles.screenTitle}>Lab</Text>
          <Text style={styles.screenSubtitle}>
            Manage lab orders, reports, and test status
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          label="Total Tests"
          value={testList.length}
          icon="🧪"
          color={Colors.teal}
        />

        <StatCard
          label="STAT Pending"
          value={testList.filter((t) => t.priority === 'STAT' && t.status === 'Pending').length}
          icon="🔴"
          color={Colors.danger}
        />

        <StatCard
          label="Results Ready"
          value={testList.filter((t) => t.status === 'Result Ready').length}
          icon="✅"
          color={Colors.success}
        />

        <StatCard
          label="Completed"
          value={testList.filter((t) => t.status === 'Completed').length}
          icon="📋"
          color={Colors.purple}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.labActions}>
        <TouchableOpacity
          style={[styles.labActionBtn, { backgroundColor: Colors.teal }]}
          onPress={() => navigation.navigate('LabTests')}
        >
          <Text style={styles.labActionText}>+ Order Test</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.labActionBtn, { backgroundColor: Colors.primary }]}
          onPress={() => navigation.navigate('LabReports')}
        >
          <Text style={styles.labActionText}>Lab Reports</Text>
        </TouchableOpacity>
      </View>

      <SectionHeader title={`${filtered.length} Tests`} />

      {filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>No lab test orders found</Text>
        </Card>
      ) : (
        filtered.map((t) => (
          <TouchableOpacity key={t.id} onPress={() => setSelectedTest(t)}>
            <Card style={styles.testCard}>
              <View style={styles.testTop}>
                <Text style={styles.testName}>{t.testName}</Text>
                <StatusBadge status={t.priority} />
              </View>

              <Text style={styles.testMeta}>
                👤 {t.patientName} • ID: {t.patientId}
              </Text>

              <Text style={styles.testMeta}>
                🕐 {t.orderTime || '-'} • ₹{t.price || 0}
              </Text>

              <View style={styles.testBottom}>
                <StatusBadge status={t.status} />

                {t.status === 'Result Ready' && (
                  <TouchableOpacity
                    style={styles.viewBtn}
                    onPress={() =>
                      navigation.navigate('LabReports', {
                        patientId: String(t.patientId),
                        testOrderId: t.id,
                      })
                    }
                  >
                    <Text style={styles.viewBtnText}>Add Report</Text>
                  </TouchableOpacity>
                )}
              </View>
            </Card>
          </TouchableOpacity>
        ))
      )}

      <Modal
        visible={!!selectedTest}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedTest(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedTest && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>{selectedTest.testName}</Text>

                  <TouchableOpacity onPress={() => setSelectedTest(null)}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                  <StatusBadge status={selectedTest.priority} />
                  <StatusBadge status={selectedTest.status} />
                </View>

                <TestRow label="Patient" value={selectedTest.patientName} />
                <TestRow label="Patient ID" value={selectedTest.patientId} />
                <TestRow label="Test ID" value={selectedTest.id} />
                <TestRow label="Category" value={selectedTest.category || '-'} />
                <TestRow label="Sample" value={selectedTest.sampleType || '-'} />

                {selectedTest.status === 'Pending' && (
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: Colors.warning, marginTop: 16 }]}
                    onPress={() => updateStatus(selectedTest, 'Processing')}
                  >
                    <Text style={styles.actionBtnText}>Mark Processing</Text>
                  </TouchableOpacity>
                )}

                {selectedTest.status !== 'Completed' && (
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: Colors.teal, marginTop: 10 }]}
                    onPress={() => updateStatus(selectedTest, 'Result Ready')}
                  >
                    <Text style={styles.actionBtnText}>Mark Result Ready</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: Colors.primary, marginTop: 10 }]}
                  onPress={() => {
                    setSelectedTest(null);
                    navigation.navigate('LabReports', {
                      patientId: String(selectedTest.patientId),
                      testOrderId: selectedTest.id,
                    });
                  }}
                >
                  <Text style={styles.actionBtnText}>Add / View Report</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function TestRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{String(value || '-')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16, paddingTop: 12 },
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
  statsRow: { flexDirection: 'row', marginBottom: 10 },
  filterRow: { flexDirection: 'row', marginBottom: 4 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.white,
    marginRight: 8,
  },
  filterTabActive: { backgroundColor: Colors.teal },
  filterText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  filterTextActive: { color: Colors.white },
  labActions: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  labActionBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  labActionText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  testCard: { padding: 12 },
  testTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  testName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  testMeta: { fontSize: 12, color: Colors.textSecondary, marginBottom: 6 },
  testBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  viewBtn: { backgroundColor: Colors.teal, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  viewBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  emptyCard: { padding: 18 },
  emptyText: { color: Colors.textSecondary, textAlign: 'center', fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, flex: 1, marginRight: 10 },
  closeBtn: { fontSize: 18, color: Colors.textSecondary },
  actionBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  detailRow: { flexDirection: 'row', paddingVertical: 7, borderBottomWidth: 1, borderColor: Colors.border },
  detailLabel: { width: 95, fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  detailValue: { flex: 1, fontSize: 13, color: Colors.textPrimary, fontWeight: '700' },
});
