import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Colors, Shadows } from '../../theme';
import { SectionHeader, Card, FormModal, showToast } from '../../components/shared';
import { reportCards } from '../../data/mockData';

const cardColors = [Colors.primary, Colors.teal, Colors.purple, Colors.warning, Colors.danger, Colors.success];

const sampleReports = {
  'Hospital KPI Dashboard': [
    { label: 'Bed Occupancy',    value: '81.7%', trend: '↑2.3%' },
    { label: 'Patient Turnover', value: '4.2 days', trend: '↓0.3' },
    { label: 'Revenue/Bed',      value: '₹12,400', trend: '↑8%' },
    { label: 'Staff Efficiency', value: '94.2%', trend: '↑1.1%' },
  ],
  'Financial P&L': [
    { label: 'Gross Revenue', value: '₹48.2L', trend: '↑12%' },
    { label: 'Expenses',      value: '₹31.4L', trend: '↑7%' },
    { label: 'Net Profit',    value: '₹16.8L', trend: '↑19%' },
    { label: 'Outstanding',   value: '₹3.6L',  trend: '↓15%' },
  ],
};

export default function ReportsScreen() {
  const [selectedReport, setSelectedReport] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);

  const scheduleFields = [
    { key: 'report',    label: 'Report Type', required: true, type: 'select', options: reportCards.map(r => r.title) },
    { key: 'frequency', label: 'Frequency',   required: true, type: 'select', options: ['Daily', 'Weekly', 'Monthly'] },
    { key: 'email',     label: 'Email',        required: true, placeholder: 'admin@hospital.com', keyboardType: 'email-address' },
  ];

  const handleSchedule = (v) => {
    if (!v.email) { showToast('Email is required', 'error'); return; }
    setShowSchedule(false);
    showToast(`Scheduled ${v.frequency} report to ${v.email} ✓`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <SectionHeader title="Reports & Analytics" action="Schedule Report" onAction={() => setShowSchedule(true)} />

      <View style={styles.grid}>
        {reportCards.map((r, i) => (
          <TouchableOpacity key={r.title} style={[styles.card, { borderTopColor: cardColors[i] }]}
            onPress={() => setSelectedReport({ ...r, color: cardColors[i] })}>
            <Text style={styles.cardIcon}>{r.icon}</Text>
            <Text style={styles.cardTitle}>{r.title}</Text>
            <Text style={styles.cardDesc}>{r.desc}</Text>
            <View style={[styles.cardBtn, { backgroundColor: cardColors[i] + '20' }]}>
              <Text style={[styles.cardBtnText, { color: cardColors[i] }]}>Generate →</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Export Options */}
      <SectionHeader title="Export Options" />
      <Card>
        {[
          { icon: '📄', label: 'Export to PDF — All reports',          action: () => showToast('Exporting PDF…') },
          { icon: '📊', label: 'Export to Excel — Financial data',      action: () => showToast('Exporting Excel…') },
          { icon: '📧', label: 'Schedule Email Report — Daily/Weekly', action: () => setShowSchedule(true) },
          { icon: '🖨️', label: 'Print — Summary reports',              action: () => showToast('Sending to printer…') },
        ].map(item => (
          <TouchableOpacity key={item.label} style={styles.exportRow} onPress={item.action}>
            <Text style={styles.exportText}>{item.icon}  {item.label}</Text>
            <Text style={{ fontSize: 16, color: Colors.textSecondary }}>›</Text>
          </TouchableOpacity>
        ))}
      </Card>

      <View style={{ height: 30 }} />

      {/* Report Detail Modal */}
      <Modal visible={!!selectedReport} transparent animationType="slide" onRequestClose={() => setSelectedReport(null)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedReport && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>{selectedReport.icon} {selectedReport.title}</Text>
                  <TouchableOpacity onPress={() => setSelectedReport(null)}>
                    <Text style={{ fontSize: 18, color: Colors.textSecondary }}>✕</Text>
                  </TouchableOpacity>
                </View>
                <Text style={{ fontSize: 13, color: Colors.textSecondary, marginBottom: 16 }}>{selectedReport.desc}</Text>

                {sampleReports[selectedReport.title] ? (
                  <View style={{ gap: 10 }}>
                    {sampleReports[selectedReport.title].map(item => (
                      <View key={item.label} style={styles.kpiRow}>
                        <Text style={styles.kpiLabel}>{item.label}</Text>
                        <Text style={[styles.kpiValue, { color: selectedReport.color }]}>{item.value}</Text>
                        <Text style={{ fontSize: 12, color: Colors.success, fontWeight: '700' }}>{item.trend}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={{ backgroundColor: '#F0F4FF', borderRadius: 12, padding: 20, alignItems: 'center' }}>
                    <Text style={{ fontSize: 32 }}>📊</Text>
                    <Text style={{ fontSize: 14, color: Colors.textSecondary, marginTop: 8, textAlign: 'center' }}>
                      Report data is being compiled. Tap Generate to create the full report.
                    </Text>
                  </View>
                )}

                <View style={{ gap: 10, marginTop: 20 }}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: selectedReport.color }]}
                    onPress={() => { showToast(`Generating ${selectedReport.title}…`); setSelectedReport(null); }}>
                    <Text style={styles.actionBtnText}>📊 Generate Full Report</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.primary }]}
                    onPress={() => { showToast('Exporting to PDF…'); setSelectedReport(null); }}>
                    <Text style={styles.actionBtnText}>📄 Export PDF</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <FormModal
        visible={showSchedule} title="Schedule Email Report" fields={scheduleFields}
        onSubmit={handleSchedule} onClose={() => setShowSchedule(false)}
        submitLabel="Schedule" submitColor={Colors.primary}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16, paddingTop: 12 },
  grid:         { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card:         { backgroundColor: Colors.white, borderRadius: 14, padding: 16, width: '48%', marginBottom: 12, borderTopWidth: 4, ...Shadows.card },
  cardIcon:     { fontSize: 28, marginBottom: 8 },
  cardTitle:    { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  cardDesc:     { fontSize: 11, color: Colors.textSecondary, marginBottom: 10 },
  cardBtn:      { paddingVertical: 6, borderRadius: 8, alignItems: 'center' },
  cardBtnText:  { fontSize: 12, fontWeight: '700' },
  exportRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: Colors.border },
  exportText:   { fontSize: 13, color: Colors.textPrimary },
  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet:        { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: '85%' },
  sheetHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sheetTitle:   { fontSize: 17, fontWeight: '800', color: Colors.textPrimary, flex: 1, marginRight: 8 },
  kpiRow:       { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFF', borderRadius: 10, padding: 12 },
  kpiLabel:     { flex: 1, fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  kpiValue:     { fontSize: 16, fontWeight: '800', marginRight: 12 },
  actionBtn:    { padding: 14, borderRadius: 12, alignItems: 'center' },
  actionBtnText:{ color: '#fff', fontWeight: '700', fontSize: 14 },
});