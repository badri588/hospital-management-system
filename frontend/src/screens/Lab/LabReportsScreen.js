import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { Colors, Shadows } from '../../theme';
import { Card, StatCard, StatusBadge, showToast } from '../../components/shared';
import { labApi, patientApi } from '../../services/api';

const ORDER_STATUSES = {
  pending: 'Pending',
  processing: 'Processing',
  resultsReady: 'Result Ready',
  completed: 'Completed',
};

export default function LabReportsScreen({ navigation, route }) {
  const initialPatientId = route?.params?.patientId || '';

  const [patientId, setPatientId] = useState(String(initialPatientId));
  const [patient, setPatient] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingStatusId, setSavingStatusId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportMode, setReportMode] = useState('add');
  const [reportForm, setReportForm] = useState({
    doctorName: '',
    result: '',
    resultStatus: 'Success',
    remarks: '',
  });

  useEffect(() => {
    if (initialPatientId) {
      searchPatient(initialPatientId);
    }
  }, [initialPatientId]);

  useEffect(() => {
    const testOrderId = route?.params?.testOrderId;
    if (!testOrderId || orders.length === 0) return;

    const found = orders.find((item) => String(item.id) === String(testOrderId));
    if (found) {
      setSelectedOrder(found);
    }
  }, [route?.params?.testOrderId, orders]);

  const setReportValue = (key, value) => {
    setReportForm((prev) => ({ ...prev, [key]: value }));
  };

  const fullName = (item) =>
    item?.name ||
    [item?.firstName, item?.lastName].filter(Boolean).join(' ').trim() ||
    'Unnamed Patient';

  const loadPatientData = async (identifier) => {
    const patientData = await patientApi.lookup(identifier);
    const orderData = await labApi.getOrdersByPatient(patientData.id);
    const reportData = await labApi.getReportsByPatient(patientData.id);

    setPatient(patientData);
    setOrders(Array.isArray(orderData) ? orderData : []);
    setReports(Array.isArray(reportData) ? reportData : []);
    return patientData;
  };

  const searchPatient = async (value = patientId) => {
    if (!String(value).trim()) {
      showToast('Enter patient ID or patient code', 'error');
      return;
    }

    try {
      setLoading(true);
      await loadPatientData(String(value).trim());
      showToast('Patient details loaded');
    } catch (error) {
      setPatient(null);
      setOrders([]);
      setReports([]);
      showToast(error.message || 'Patient not found', 'error');
    } finally {
      setLoading(false);
    }
  };

  const refreshCurrentPatient = async () => {
    if (!patient?.id) return;

    try {
      setLoading(true);
      const patientData = await loadPatientData(String(patient.id));
      setPatient(patientData);
    } catch (error) {
      showToast(error.message || 'Failed to refresh patient data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = useMemo(() => {
    const keyword = search.toLowerCase();
    return reports.filter((report) =>
      `${report.patientName} ${report.doctorName} ${report.testName} ${report.resultStatus}`
        .toLowerCase()
        .includes(keyword)
    );
  }, [reports, search]);

  const getReportForOrder = (order) => {
    return reports.find((report) => String(report.labTestOrderId) === String(order.id));
  };

  const updateOrderStatus = async (order, status) => {
    try {
      setSavingStatusId(order.id);
      await labApi.updateOrderStatus(order.id, status);
      await refreshCurrentPatient();
      showToast(`Marked as ${status}`);
    } catch (error) {
      showToast(error.message || 'Status update failed', 'error');
    } finally {
      setSavingStatusId(null);
    }
  };

  const openReportModal = (order) => {
    const existingReport = getReportForOrder(order);
    setSelectedOrder(order);
    setReportMode(existingReport ? 'view' : 'add');
    setReportForm({
      doctorName: existingReport?.doctorName || '',
      result: existingReport?.result || '',
      resultStatus: existingReport?.resultStatus || 'Success',
      remarks: existingReport?.remarks || '',
    });
    setReportModalVisible(true);
  };

  const saveReport = async () => {
    if (!patient?.id || !selectedOrder?.id) {
      showToast('Select an order first', 'error');
      return;
    }

    if (!reportForm.result.trim()) {
      showToast('Result is required', 'error');
      return;
    }

    try {
      setLoading(true);
      await labApi.createReport({
        labTestOrderId: selectedOrder.id,
        patientId: patient.id,
        doctorName: reportForm.doctorName,
        result: reportForm.result,
        resultStatus: reportForm.resultStatus,
        remarks: reportForm.remarks,
      });

      showToast('Report saved successfully');
      setReportModalVisible(false);
      await refreshCurrentPatient();
    } catch (error) {
      showToast(error.message || 'Report save failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const printReport = (report) => {
    if (typeof window === 'undefined' || !window.open) {
      showToast(`Printing report for ${report?.testName || 'test'}`);
      return;
    }

    const patientName = report?.patientName || patient?.name || patient?.patientName || '-';
    const patientCode =
      report?.patientCode ||
      patient?.patientCode ||
      (patient?.id || report?.patientId
        ? `PAT-${String(patient?.id || report?.patientId).padStart(4, '0')}`
        : '-');
    const patientId = report?.patientId || patient?.id || '-';
    const mobileNumber = report?.mobileNumber || patient?.mobile || patient?.mobileNumber || '-';
    const age = report?.age || patient?.age || '-';
    const gender = report?.gender || patient?.gender || '-';
    const testName = report?.testName || report?.test?.testName || report?.name || '-';
    const category = report?.category || report?.testCategory || report?.test?.category || '-';
    const sampleType = report?.sampleType || report?.sample || report?.sampleName || '-';
    const doctorName = report?.doctorName || report?.assignedDoctor || report?.doctor || '-';
    const resultStatus = report?.resultStatus || report?.status || report?.reportStatus || '-';
    const result = report?.result || report?.reportResult || report?.remarks || report?.notes || '-';
    const remarks = report?.remarks || report?.notes || '-';
    const reportDate = report?.createdAt || report?.updatedAt || report?.reportDate || new Date().toLocaleString();

    const escapeHtml = (value) =>
      String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Lab Report - ${escapeHtml(patientName)}</title>
          <style>
            @page {
              size: A4;
              margin: 16mm;
            }
            body {
              margin: 0;
              font-family: Arial, Helvetica, sans-serif;
              color: #111827;
              background: #fff;
            }
            .sheet {
              width: 100%;
              box-sizing: border-box;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #1e3a8a;
              padding-bottom: 12px;
              margin-bottom: 18px;
            }
            .title {
              font-size: 22px;
              font-weight: 700;
              color: #1e3a8a;
              margin: 0 0 4px;
            }
            .subtitle {
              font-size: 12px;
              color: #6b7280;
              margin: 0;
            }
            .badge {
              display: inline-block;
              padding: 6px 12px;
              border-radius: 999px;
              background: #e0f2fe;
              color: #075985;
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
            }
            .section {
              margin-bottom: 16px;
              border: 1px solid #dbe3f0;
              border-radius: 10px;
              overflow: hidden;
            }
            .section-title {
              background: #f8fafc;
              padding: 10px 14px;
              font-weight: 700;
              font-size: 13px;
              color: #0f172a;
              border-bottom: 1px solid #dbe3f0;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 12px 18px;
              padding: 14px;
            }
            .field {
              display: flex;
              flex-direction: column;
              gap: 4px;
            }
            .label {
              font-size: 11px;
              color: #6b7280;
              text-transform: uppercase;
              letter-spacing: 0.03em;
            }
            .value {
              font-size: 13px;
              font-weight: 600;
              color: #111827;
              word-break: break-word;
            }
            .result-box {
              padding: 14px;
              font-size: 13px;
              line-height: 1.6;
              white-space: pre-wrap;
              min-height: 90px;
            }
            .footer {
              margin-top: 18px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              gap: 16px;
              color: #6b7280;
              font-size: 11px;
              border-top: 1px solid #dbe3f0;
              padding-top: 10px;
            }
            .signature {
              min-width: 180px;
              text-align: center;
            }
            .line {
              border-top: 1px solid #9ca3af;
              margin-top: 28px;
              padding-top: 6px;
            }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="header">
              <div>
                <h1 class="title">Lab Report</h1>
                <p class="subtitle">Patient and diagnostic report summary</p>
              </div>
              <div class="badge">${escapeHtml(resultStatus)}</div>
            </div>

            <div class="section">
              <div class="section-title">Patient Details</div>
              <div class="grid">
                <div class="field">
                  <div class="label">Patient Name</div>
                  <div class="value">${escapeHtml(patientName)}</div>
                </div>
                <div class="field">
                  <div class="label">Patient Code</div>
                  <div class="value">${escapeHtml(patientCode)}</div>
                </div>
                <div class="field">
                  <div class="label">Patient ID</div>
                  <div class="value">${escapeHtml(patientId)}</div>
                </div>
                <div class="field">
                  <div class="label">Mobile Number</div>
                  <div class="value">${escapeHtml(mobileNumber)}</div>
                </div>
                <div class="field">
                  <div class="label">Age</div>
                  <div class="value">${escapeHtml(age)}</div>
                </div>
                <div class="field">
                  <div class="label">Gender</div>
                  <div class="value">${escapeHtml(gender)}</div>
                </div>
              </div>
            </div>

            <div class="section">
              <div class="section-title">Lab Test Details</div>
              <div class="grid">
                <div class="field">
                  <div class="label">Test Name</div>
                  <div class="value">${escapeHtml(testName)}</div>
                </div>
                <div class="field">
                  <div class="label">Category</div>
                  <div class="value">${escapeHtml(category)}</div>
                </div>
                <div class="field">
                  <div class="label">Sample Type</div>
                  <div class="value">${escapeHtml(sampleType)}</div>
                </div>
                <div class="field">
                  <div class="label">Doctor</div>
                  <div class="value">${escapeHtml(doctorName)}</div>
                </div>
                <div class="field">
                  <div class="label">Report Date</div>
                  <div class="value">${escapeHtml(reportDate)}</div>
                </div>
                <div class="field">
                  <div class="label">Status</div>
                  <div class="value">${escapeHtml(resultStatus)}</div>
                </div>
              </div>
            </div>

            <div class="section">
              <div class="section-title">Result</div>
              <div class="result-box">${escapeHtml(result)}</div>
            </div>

            <div class="section">
              <div class="section-title">Remarks</div>
              <div class="result-box">${escapeHtml(remarks)}</div>
            </div>

            <div class="footer">
              <div>Printed on ${escapeHtml(new Date().toLocaleString())}</div>
              <div class="signature">
                <div class="line">Lab Technician / Doctor Signature</div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      showToast('Popup blocked. Please allow popups to print the lab report.');
      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const pendingCount = orders.filter((item) => item.status === ORDER_STATUSES.pending).length;
  const processingCount = orders.filter((item) => item.status === ORDER_STATUSES.processing).length;
  const readyCount = orders.filter((item) => item.status === ORDER_STATUSES.resultsReady).length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Lab Reports</Text>
          <Text style={styles.subtitle}>
            Move orders through processing, results ready, then add or print reports
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        <StatCard icon="🧪" label="Pending" value={String(pendingCount)} color={Colors.warning} />
        <StatCard icon="⚙️" label="Processing" value={String(processingCount)} color={Colors.primary} />
      </View>
      <View style={[styles.stats, { marginTop: 8 }]}>
        <StatCard icon="✅" label="Ready" value={String(readyCount)} color={Colors.success} />
        <StatCard icon="📄" label="Reports" value={String(reports.length)} color={Colors.teal} />
      </View>

      <Card style={styles.formCard}>
        <Text style={styles.formTitle}>Search Patient</Text>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Enter Patient ID, PAT-0003, or name"
            placeholderTextColor="#90A4AE"
            value={patientId}
            onChangeText={setPatientId}
            keyboardType="default"
          />

          <TouchableOpacity style={styles.searchBtn} onPress={() => searchPatient()} disabled={loading}>
            <Text style={styles.searchBtnText}>{loading ? '...' : 'Search'}</Text>
          </TouchableOpacity>
        </View>

        {patient && (
          <View style={styles.patientBox}>
            <Text style={styles.patientName}>{fullName(patient)}</Text>
            <Text style={styles.patientMeta}>
              Patient ID: {patient.patientCode || `PAT-${String(patient.id).padStart(4, '0')}`}
            </Text>
            <Text style={styles.patientMeta}>Mobile: {patient.mobile || 'N/A'}</Text>
            <Text style={styles.patientMeta}>
              Age: {patient.age || 'N/A'} • Gender: {patient.gender || 'N/A'}
            </Text>
          </View>
        )}
      </Card>

      {patient && (
        <Card style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.formTitle}>Test Orders</Text>
            <TouchableOpacity onPress={refreshCurrentPatient}>
              <Text style={styles.refreshText}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {orders.length === 0 ? (
            <Text style={styles.emptyText}>No test orders found for this patient</Text>
          ) : (
            orders.map((item) => {
              const report = getReportForOrder(item);
              const actionLabel =
                item.status === ORDER_STATUSES.pending
                  ? 'Mark as Processing'
                  : item.status === ORDER_STATUSES.processing
                    ? 'Make Results Ready'
                    : report
                      ? 'Add / View Report'
                      : 'Add Report';

              return (
                <View key={item.id} style={styles.orderCard}>
                  <View style={styles.orderTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.orderTitle}>{item.testName}</Text>
                      <Text style={styles.orderMeta}>
                        ID: {item.id} • {item.priority} • {item.status}
                      </Text>
                    </View>
                    <StatusBadge status={item.status} />
                  </View>

                  <Text style={styles.orderMeta}>
                    Category: {item.category || 'General'} • Sample: {item.sampleType || 'N/A'}
                  </Text>

                  <View style={styles.actionRow}>
                    {item.status === ORDER_STATUSES.pending && (
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: Colors.primary }]}
                        onPress={() => updateOrderStatus(item, ORDER_STATUSES.processing)}
                        disabled={savingStatusId === item.id}
                      >
                        <Text style={styles.smallBtnText}>
                          {savingStatusId === item.id ? '...' : 'Mark as Processing'}
                        </Text>
                      </TouchableOpacity>
                    )}

                    {item.status === ORDER_STATUSES.processing && (
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: Colors.success }]}
                        onPress={() => updateOrderStatus(item, ORDER_STATUSES.resultsReady)}
                        disabled={savingStatusId === item.id}
                      >
                        <Text style={styles.smallBtnText}>
                          {savingStatusId === item.id ? '...' : 'Make Results Ready'}
                        </Text>
                      </TouchableOpacity>
                    )}

                    {item.status === ORDER_STATUSES.resultsReady && (
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: Colors.teal }]}
                        onPress={() => openReportModal(item)}
                      >
                        <Text style={styles.smallBtnText}>{actionLabel}</Text>
                      </TouchableOpacity>
                    )}

                    {(item.status === ORDER_STATUSES.completed || report) && (
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: Colors.teal }]}
                        onPress={() => openReportModal(item)}
                      >
                        <Text style={styles.smallBtnText}>View Report</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </Card>
      )}

      <TextInput
        style={styles.search}
        placeholder="Search saved reports"
        placeholderTextColor="#90A4AE"
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.sectionTitle}>Reports</Text>

      {filteredReports.length === 0 ? (
        <Card style={styles.reportCard}>
          <Text style={styles.emptyText}>No reports found</Text>
        </Card>
      ) : (
        filteredReports.map((item) => (
          <Card key={item.id} style={styles.reportCard}>
            <View style={styles.reportTop}>
              <Text style={styles.reportTitle}>{item.patientName}</Text>
              <StatusBadge status={item.resultStatus} />
            </View>

            <Text style={styles.reportMeta}>
              {item.testName} • {item.doctorName || 'Doctor N/A'}
            </Text>

            <Text style={styles.reportMeta}>
              Result: {item.result || 'No result'}
            </Text>

            <Text style={styles.reportMeta}>
              Remarks: {item.remarks || 'No remarks'}
            </Text>

            <TouchableOpacity
              style={[styles.printBtn, { backgroundColor: Colors.primary }]}
              onPress={() => printReport(item)}
            >
              <Text style={styles.printBtnText}>Print</Text>
            </TouchableOpacity>
          </Card>
        ))
      )}

      <Modal
        visible={reportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReportModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {reportMode === 'view' ? 'View Report' : 'Add Report'}
              </Text>
              <TouchableOpacity onPress={() => setReportModalVisible(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedOrder && (
              <>
                <View style={styles.selectedBox}>
                  <Text style={styles.selectedText}>Test: {selectedOrder.testName}</Text>
                  <Text style={styles.selectedMeta}>
                    Normal Range: {selectedOrder.normalRange || 'N/A'}
                  </Text>
                  <Text style={styles.selectedMeta}>
                    Sample: {selectedOrder.sampleType || 'N/A'}
                  </Text>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Doctor Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Doctor Name"
                    placeholderTextColor="#90A4AE"
                    value={reportForm.doctorName}
                    onChangeText={(value) => setReportValue('doctorName', value)}
                    editable={reportMode !== 'view'}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Result *</Text>
                  <TextInput
                    style={[styles.input, styles.multiline]}
                    placeholder="Enter result details"
                    placeholderTextColor="#90A4AE"
                    value={reportForm.result}
                    onChangeText={(value) => setReportValue('result', value)}
                    multiline
                    editable={reportMode !== 'view'}
                  />
                </View>

                <Text style={styles.label}>Result Status *</Text>
                <View style={styles.statusRow}>
                  {['Success', 'Fail'].map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.statusBtn,
                        reportForm.resultStatus === item && styles.statusBtnActive,
                        reportForm.resultStatus === item &&
                          item === 'Fail' && { backgroundColor: Colors.danger, borderColor: Colors.danger },
                      ]}
                      onPress={() => reportMode !== 'view' && setReportValue('resultStatus', item)}
                      disabled={reportMode === 'view'}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          reportForm.resultStatus === item && styles.statusTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Remarks</Text>
                  <TextInput
                    style={[styles.input, styles.multiline]}
                    placeholder="Remarks"
                    placeholderTextColor="#90A4AE"
                    value={reportForm.remarks}
                    onChangeText={(value) => setReportValue('remarks', value)}
                    multiline
                    editable={reportMode !== 'view'}
                  />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.modalBtn, { backgroundColor: Colors.border }]}
                    onPress={() => setReportModalVisible(false)}
                  >
                    <Text style={styles.modalBtnTextDark}>Close</Text>
                  </TouchableOpacity>

                  {reportMode === 'view' ? (
                    <TouchableOpacity
                      style={[styles.modalBtn, { backgroundColor: Colors.primary }]}
                      onPress={() => {
                        const existing = getReportForOrder(selectedOrder);
                        if (existing) {
                          printReport(existing);
                        }
                      }}
                    >
                      <Text style={styles.modalBtnText}>Print</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.modalBtn, { backgroundColor: Colors.primary }]}
                      onPress={saveReport}
                    >
                      <Text style={styles.modalBtnText}>Save Report</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    marginRight: 12,
    ...Shadows.card,
  },
  backText: { fontSize: 24, color: Colors.textPrimary, marginTop: -2 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  subtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2, lineHeight: 18 },
  stats: { flexDirection: 'row', marginBottom: 12 },
  formCard: { marginBottom: 12, padding: 16 },
  formTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  refreshText: { color: Colors.primary, fontWeight: '800' },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#F8FAFF',
    color: Colors.textPrimary,
  },
  searchBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  searchBtnText: { color: '#fff', fontWeight: '800' },
  patientBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  patientName: { fontSize: 15, fontWeight: '900', color: Colors.textPrimary },
  patientMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 3, fontWeight: '600' },
  orderCard: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#F8FAFF',
  },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderTitle: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary, marginBottom: 3 },
  orderMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 10 },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  smallBtnText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  selectedBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  selectedText: { fontWeight: '900', color: Colors.textPrimary },
  selectedMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6 },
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
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  statusRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statusBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  statusBtnActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  statusText: { color: Colors.textSecondary, fontWeight: '800' },
  statusTextActive: { color: '#fff' },
  reportCard: { marginBottom: 10 },
  reportTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reportTitle: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary, flex: 1, marginRight: 10 },
  reportMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  printBtn: {
    marginTop: 10,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  printBtnText: { color: '#fff', fontWeight: '800' },
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontWeight: '700',
    paddingVertical: 10,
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
    padding: 18,
    maxHeight: '90%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  closeText: { fontSize: 18, color: Colors.textSecondary, fontWeight: '700' },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalBtnText: { color: '#fff', fontWeight: '800' },
  modalBtnTextDark: { color: Colors.textSecondary, fontWeight: '800' },
});
