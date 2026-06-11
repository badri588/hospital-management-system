// import React, { useState } from 'react';
// import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
// import { Colors, Shadows } from '../../theme';
// import { StatCard, SectionHeader, Card, StatusBadge, TableHeader, TableRow, FormModal, ConfirmDialog, showToast } from '../../components/shared';
// import { medicines as initialMeds, prescriptions as initialRx } from '../../data/mockData';

// const CATEGORIES = ['Analgesic', 'Antibiotic', 'Antidiabetic', 'Statin', 'Antihyp.', 'Vitamin', 'Antacid', 'Antifungal'];
// const UNITS = ['tabs', 'caps', 'vials', 'syrup', 'cream', 'drops'];

// export default function PharmacyScreen() {
//   const [medList, setMedList] = useState(initialMeds);
//   const [rxList, setRxList] = useState(initialRx);
//   const [search, setSearch] = useState('');
//   const [tab, setTab] = useState('Inventory');
//   const [showAddDrug, setShowAddDrug] = useState(false);
//   const [dispenseTarget, setDispenseTarget] = useState(null);

//   const filtered = medList.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

//   const drugFields = [
//     { key: 'name',     label: 'Drug Name',     required: true, placeholder: 'e.g. Paracetamol 500mg' },
//     { key: 'category', label: 'Category',       required: true, type: 'select', options: CATEGORIES },
//     { key: 'stock',    label: 'Stock Quantity', required: true, placeholder: 'e.g. 500', keyboardType: 'numeric' },
//     { key: 'unit',     label: 'Unit',           required: true, type: 'select', options: UNITS },
//     { key: 'price',    label: 'Price (₹)',       required: false, placeholder: 'e.g. 5.00', keyboardType: 'numeric' },
//     { key: 'expiry',   label: 'Expiry',          required: false, placeholder: 'e.g. Dec 2027' },
//   ];

//   const handleAddDrug = (v) => {
//     if (!v.name || !v.stock) { showToast('Name and stock required', 'error'); return; }
//     const qty = parseInt(v.stock) || 0;
//     setMedList(prev => [...prev, {
//       id: `M-${String(prev.length + 1).padStart(2, '0')}`,
//       name: v.name, category: v.category || 'General',
//       stock: qty, unit: v.unit || 'tabs',
//       price: parseFloat(v.price) || 0,
//       expiry: v.expiry || 'TBD',
//       status: qty < 150 ? 'Low Stock' : 'In Stock',
//     }]);
//     setShowAddDrug(false);
//     showToast(`${v.name} added to inventory ✓`);
//   };

//   const handleDispense = () => {
//     setRxList(prev => prev.map(rx =>
//       rx.rxNo === dispenseTarget.rxNo ? { ...rx, status: 'Completed' } : rx
//     ));
//     setDispenseTarget(null);
//     showToast(`Prescription dispensed ✓`);
//   };

//   return (
//     <View style={styles.container}>
//       {/* Stats */}
//       <View style={styles.statsRow}>
//         <StatCard label="Total Meds" value={medList.length} icon="💊" color={Colors.teal}    />
//         <StatCard label="Low Stock"  value={medList.filter(m => m.status === 'Low Stock').length} icon="⚠️" color={Colors.warning} />
//         <StatCard label="Expiring"   value="8"  icon="📅" color={Colors.danger}  />
//         <StatCard label="Dispensed"  value={rxList.filter(r => r.status === 'Completed').length + 153} icon="✅" color={Colors.success} />
//       </View>

//       {/* Tabs */}
//       <View style={styles.tabs}>
//         {['Inventory', 'Prescriptions'].map(t => (
//           <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
//             <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
//           </TouchableOpacity>
//         ))}
//       </View>

//       {tab === 'Inventory' ? (
//         <>
//           <View style={styles.searchBar}>
//             <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
//             <TextInput style={styles.searchInput} placeholder="Search medicines…" value={search} onChangeText={setSearch} placeholderTextColor="#90A4AE" />
//             {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')}><Text style={{ color: Colors.textSecondary }}>✕</Text></TouchableOpacity>}
//           </View>
//           <ScrollView showsVerticalScrollIndicator={false}>
//             <SectionHeader title={`${filtered.length} Medicines`} action="+ Add Drug" onAction={() => setShowAddDrug(true)} />
//             {filtered.map(m => (
//               <Card key={m.id} style={styles.medCard}>
//                 <View style={styles.medTop}>
//                   <Text style={styles.medName}>{m.name}</Text>
//                   <StatusBadge status={m.status} />
//                 </View>
//                 <View style={styles.medRow}>
//                   <Text style={styles.medMeta}>🏷 {m.category}</Text>
//                   <Text style={styles.medMeta}>📦 {m.stock} {m.unit}</Text>
//                   <Text style={styles.medMeta}>₹{m.price}</Text>
//                   <Text style={styles.medMeta}>📅 {m.expiry}</Text>
//                 </View>
//                 {m.status === 'Low Stock' && (
//                   <TouchableOpacity style={styles.reorderBtn} onPress={() => showToast(`Reorder placed for ${m.name} ✓`)}>
//                     <Text style={styles.reorderText}>🔄 Reorder Now</Text>
//                   </TouchableOpacity>
//                 )}
//               </Card>
//             ))}
//             <View style={{ height: 30 }} />
//           </ScrollView>
//         </>
//       ) : (
//         <ScrollView showsVerticalScrollIndicator={false}>
//           <SectionHeader title="Prescriptions" />
//           <Card>
//             <TableHeader columns={['Rx No.', 'Patient', 'Status']} widths={[70, 120, 100]} />
//             {rxList.map(rx => (
//               <TableRow key={rx.rxNo}
//                 columns={['Rx No.', 'Patient', 'Status']}
//                 widths={[70, 120, 100]}
//                 data={[rx.rxNo, rx.patient, <StatusBadge key={rx.rxNo} status={rx.status} />]}
//               />
//             ))}
//           </Card>
//           {rxList.map(rx => (
//             <Card key={rx.rxNo}>
//               <Text style={{ fontWeight: '700', color: Colors.textPrimary, fontSize: 14 }}>{rx.rxNo} — {rx.patient}</Text>
//               <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 4 }}>💊 {rx.medicines}</Text>
//               <Text style={{ color: Colors.textSecondary, fontSize: 12, marginTop: 2 }}>👨‍⚕️ {rx.doctor}  •  🕐 {rx.time}</Text>
//               <TouchableOpacity
//                 style={[styles.dispenseBtn, { backgroundColor: rx.status === 'Completed' ? Colors.success : Colors.primary }]}
//                 onPress={() => rx.status !== 'Completed' && setDispenseTarget(rx)}>
//                 <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>
//                   {rx.status === 'Completed' ? '✓ Dispensed' : 'Dispense Now'}
//                 </Text>
//               </TouchableOpacity>
//             </Card>
//           ))}
//           <View style={{ height: 30 }} />
//         </ScrollView>
//       )}

//       <FormModal
//         visible={showAddDrug} title="Add New Drug" fields={drugFields}
//         onSubmit={handleAddDrug} onClose={() => setShowAddDrug(false)}
//         submitLabel="Add to Inventory" submitColor={Colors.teal}
//       />

//       <ConfirmDialog
//         visible={!!dispenseTarget}
//         title="Dispense Prescription"
//         message={`Dispense ${dispenseTarget?.medicines} for ${dispenseTarget?.patient}?`}
//         onConfirm={handleDispense}
//         onCancel={() => setDispenseTarget(null)}
//         confirmLabel="Dispense"
//         confirmColor={Colors.primary}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container:     { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16, paddingTop: 12 },
//   statsRow:      { flexDirection: 'row', marginBottom: 12 },
//   tabs:          { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 12, padding: 4, marginBottom: 8, ...Shadows.card },
//   tab:           { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
//   tabActive:     { backgroundColor: Colors.teal },
//   tabText:       { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
//   tabTextActive: { color: Colors.white },
//   searchBar:     { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 12, marginBottom: 4, ...Shadows.card },
//   searchInput:   { flex: 1, height: 44, fontSize: 14, color: Colors.textPrimary },
//   medCard:       { padding: 12 },
//   medTop:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
//   medName:       { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
//   medRow:        { flexDirection: 'row', flexWrap: 'wrap' },
//   medMeta:       { fontSize: 12, color: Colors.textSecondary, marginRight: 12, marginTop: 2 },
//   reorderBtn:    { marginTop: 8, backgroundColor: '#FFF3E0', padding: 8, borderRadius: 8, alignItems: 'center' },
//   reorderText:   { color: Colors.warning, fontWeight: '700', fontSize: 13 },
//   dispenseBtn:   { marginTop: 10, padding: 10, borderRadius: 10, alignItems: 'center' },
// });

import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import {
  StatCard,
  SectionHeader,
  Card,
  StatusBadge,
  ConfirmDialog,
  showToast,
} from "../../components/shared";
import { financeApi, pharmacyApi, patientApi } from "../../services/api";

const CATEGORIES = [
  "Analgesic",
  "Antibiotic",
  "Antidiabetic",
  "Statin",
  "Antihypertensive",
  "Vitamin",
  "Antacid",
  "Antifungal",
];

const DOSAGE_FORMS = [
  "Tablet",
  "Capsule",
  "Injection",
  "Syrup",
  "Cream",
  "Drops",
  "Inhaler",
];

const UNITS = ["Tablet", "Strip", "Box", "Bottle", "Vial", "Ampoule", "Sachet"];

export default function PharmacyScreen({ navigation, route }) {
  const [tab, setTab] = useState("Inventory");
  const [loading, setLoading] = useState(false);

  const [medList, setMedList] = useState([]);
  const [deliveryList, setDeliveryList] = useState([]);
  const [stats, setStats] = useState({
    totalMeds: 0,
    lowStock: 0,
    expiring: 0,
    delivered: 0,
  });

  const [inventorySearch, setInventorySearch] = useState("");
  const [stockSearch, setStockSearch] = useState("");
  const [stockResults, setStockResults] = useState([]);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [stockUpdateTarget, setStockUpdateTarget] = useState(null);
  const [stockUpdateValue, setStockUpdateValue] = useState("");

  const [medicineForm, setMedicineForm] = useState({
    name: "",
    genericName: "",
    category: "",
    dosageForm: "",
    strength: "",
    unit: "",
    purchasePrice: "",
    price: "",
    batchNumber: "",
    manufacturerName: "",
    expiry: "",
    stock: "",
    reorderLevel: "",
    rackLocation: "",
  });

  const [deliveryForm, setDeliveryForm] = useState({
    patientId: "",
    patientName: "",
    patientMobile: "",
    medicineQuery: "",
    drugId: "",
    medicineName: "",
    drugCode: "",
    availableStock: "",
    unitPrice: "",
    quantity: "",
    paymentMode: "Cash",
  });
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [deliveryItems, setDeliveryItems] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [pendingOnlineDelivery, setPendingOnlineDelivery] = useState(null);
  const [detailPopup, setDetailPopup] = useState(null);

  useEffect(() => {
    loadPharmacyData();
  }, []);

  useEffect(() => {
    if (!route?.params?.paymentDone || !pendingOnlineDelivery) {
      return;
    }

    const paymentResult = route?.params?.paymentResult || {};

    const run = async () => {
      try {
        await finalizeDelivery({
          ...pendingOnlineDelivery,
          paymentMode: "Online",
          paymentStatus: "Paid",
          razorpayPaymentId:
            paymentResult.razorpay_payment_id || paymentResult.payment_id || "",
        });

        setReceipt({
          patientName: pendingOnlineDelivery.patientName,
          patientMobile: pendingOnlineDelivery.patientMobile,
          medicineSummary: pendingOnlineDelivery.medicineSummary,
          items: pendingOnlineDelivery.deliveryItemsSnapshot,
          totalAmount: pendingOnlineDelivery.totalAmount,
          paymentMode: "Online",
        });

        showToast("Medicine delivered successfully");
        clearDeliveryForm();
        setPendingOnlineDelivery(null);
        await loadPharmacyData();
        setTab("Inventory");
      } catch (error) {
        showToast(error.message || "Delivery failed", "error");
      } finally {
        navigation.setParams?.({
          paymentDone: undefined,
          paymentResult: undefined,
        });
      }
    };

    run();
  }, [
    route?.params?.paymentDone,
    route?.params?.paymentResult,
    pendingOnlineDelivery,
    navigation,
  ]);

  const loadPharmacyData = async () => {
    try {
      setLoading(true);

      const [drugs, deliveries, pharmacyStats] = await Promise.all([
        pharmacyApi.getDrugs(),
        pharmacyApi.getDeliveries(),
        pharmacyApi.getStats(),
      ]);

      setMedList(Array.isArray(drugs) ? drugs : []);
      setDeliveryList(Array.isArray(deliveries) ? deliveries : []);
      setStats({
        totalMeds: pharmacyStats?.totalMeds || 0,
        lowStock: pharmacyStats?.lowStock || 0,
        expiring: pharmacyStats?.expiring || 0,
        delivered: pharmacyStats?.delivered || 0,
      });
    } catch (error) {
      showToast(error.message || "Failed to load pharmacy data", "error");
    } finally {
      setLoading(false);
    }
  };

  const setMed = (key, value) => {
    setMedicineForm((prev) => ({ ...prev, [key]: value }));
  };

  const setDelivery = (key, value) => {
    setDeliveryForm((prev) => ({ ...prev, [key]: value }));
  };

  const clearMedicineForm = () => {
    setMedicineForm({
      name: "",
      genericName: "",
      category: "",
      dosageForm: "",
      strength: "",
      unit: "",
      purchasePrice: "",
      price: "",
      batchNumber: "",
      manufacturerName: "",
      expiry: "",
      stock: "",
      reorderLevel: "",
      rackLocation: "",
    });
  };

  const clearDeliveryForm = () => {
    setDeliveryForm({
      patientId: "",
      patientName: "",
      patientMobile: "",
      medicineQuery: "",
      drugId: "",
      medicineName: "",
      drugCode: "",
      availableStock: "",
      unitPrice: "",
      quantity: "",
      paymentMode: "Cash",
    });
    setSelectedPatient(null);
    setDeliveryItems([]);
  };

  const saveMedicine = async () => {
    if (
      !medicineForm.name ||
      !medicineForm.genericName ||
      !medicineForm.category ||
      !medicineForm.dosageForm ||
      !medicineForm.unit ||
      !medicineForm.stock
    ) {
      showToast("Please fill required medicine fields", "error");
      return;
    }

    try {
      const payload = {
        ...medicineForm,
        purchasePrice: medicineForm.purchasePrice
          ? Number(medicineForm.purchasePrice)
          : null,
        price: medicineForm.price ? Number(medicineForm.price) : null,
        stock: Number(medicineForm.stock),
        reorderLevel: medicineForm.reorderLevel
          ? Number(medicineForm.reorderLevel)
          : null,
      };

      await pharmacyApi.createDrug(payload);
      showToast("Medicine added successfully");
      clearMedicineForm();
      await loadPharmacyData();
      setTab("Inventory");
    } catch (error) {
      showToast(error.message || "Medicine save failed", "error");
    }
  };

  const deleteMedicine = async () => {
    if (!deleteTarget) return;

    try {
      await pharmacyApi.deleteDrug(deleteTarget.id);
      showToast("Medicine deleted successfully");
      setDeleteTarget(null);
      await loadPharmacyData();
    } catch (error) {
      showToast(error.message || "Delete failed", "error");
    }
  };

  const openStockUpdate = (item) => {
    setStockUpdateTarget(item);
    setStockUpdateValue(String(item.stock ?? 0));
  };

  const saveStockUpdate = async () => {
    if (!stockUpdateTarget) return;

    const nextStock = Number(stockUpdateValue);

    if (!Number.isFinite(nextStock) || nextStock < 0) {
      showToast("Enter a valid stock quantity", "error");
      return;
    }

    try {
      await pharmacyApi.updateDrug(stockUpdateTarget.id, {
        name: stockUpdateTarget.name,
        genericName: stockUpdateTarget.genericName,
        category: stockUpdateTarget.category,
        dosageForm: stockUpdateTarget.dosageForm,
        strength: stockUpdateTarget.strength,
        unit: stockUpdateTarget.unit,
        purchasePrice: stockUpdateTarget.purchasePrice,
        price: stockUpdateTarget.price,
        batchNumber: stockUpdateTarget.batchNumber,
        manufacturerName: stockUpdateTarget.manufacturerName,
        expiry: stockUpdateTarget.expiry,
        stock: nextStock,
        reorderLevel: stockUpdateTarget.reorderLevel,
        rackLocation: stockUpdateTarget.rackLocation,
      });

      showToast("Medicine stock updated");
      setStockUpdateTarget(null);
      setStockUpdateValue("");
      await loadPharmacyData();
    } catch (error) {
      showToast(error.message || "Stock update failed", "error");
    }
  };

  const searchMedicineForDelivery = async () => {
    if (!deliveryForm.medicineQuery.trim()) {
      showToast("Enter medicine name or code", "error");
      return;
    }

    try {
      const results = await pharmacyApi.searchDrugs(
        deliveryForm.medicineQuery.trim(),
      );

      if (!results || results.length === 0) {
        showToast("Medicine not found", "error");
        return;
      }

      const drug = results[0];

      setDeliveryForm((prev) => ({
        ...prev,
        drugId: drug.id,
        medicineName: drug.name,
        drugCode: drug.drugCode,
        availableStock: String(drug.stock || 0),
        unitPrice: String(drug.price || 0),
      }));

      showToast("Medicine selected");
    } catch (error) {
      showToast(error.message || "Medicine search failed", "error");
    }
  };

  const addMedicineToDelivery = () => {
    if (!deliveryForm.drugId || !deliveryForm.medicineName) {
      showToast("Search and select a medicine first", "error");
      return;
    }

    const quantity = Number(deliveryForm.quantity);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      showToast("Enter a valid quantity", "error");
      return;
    }

    if (quantity > Number(deliveryForm.availableStock || 0)) {
      showToast("Insufficient medicine stock", "error");
      return;
    }

    setDeliveryItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => String(item.drugId) === String(deliveryForm.drugId),
      );

      if (existingIndex >= 0) {
        const existing = prev[existingIndex];
        const mergedQuantity = Number(existing.quantity || 0) + quantity;

        if (mergedQuantity > Number(deliveryForm.availableStock || 0)) {
          showToast("Insufficient medicine stock", "error");
          return prev;
        }

        return prev.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: mergedQuantity }
            : item,
        );
      }

      return [
        ...prev,
        {
          drugId: deliveryForm.drugId,
          medicineName: deliveryForm.medicineName,
          drugCode: deliveryForm.drugCode,
          availableStock: Number(deliveryForm.availableStock || 0),
          unitPrice: Number(deliveryForm.unitPrice || 0),
          quantity,
        },
      ];
    });

    setDeliveryForm((prev) => ({
      ...prev,
      medicineQuery: "",
      drugId: "",
      medicineName: "",
      drugCode: "",
      availableStock: "",
      unitPrice: "",
      quantity: "",
    }));

    showToast("Medicine added to delivery list");
  };

  const removeDeliveryItem = (index) => {
    setDeliveryItems((prev) =>
      prev.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const searchPatient = async () => {
    const query = deliveryForm.patientId.trim();

    if (!query) {
      showToast("Enter patient ID, name, or code", "error");
      return;
    }

    try {
      let patient;

      try {
        patient = await patientApi.lookup(query);
      } catch (lookupError) {
        if (/^\d+$/.test(query)) {
          patient = await patientApi.getById(query);
        } else {
          throw lookupError;
        }
      }

      const found = Array.isArray(patient) ? patient[0] : patient;

      if (!found) {
        showToast("Patient not found", "error");
        return;
      }

      const patientName =
        found.name ||
        `${found.firstName || ""} ${found.lastName || ""}`.trim() ||
        found.patientName ||
        "Unknown";

      setDeliveryForm((prev) => ({
        ...prev,
        patientId: String(found.id || found.patientId || prev.patientId || ""),
        patientName,
        patientMobile: found.mobile || found.phone || "",
      }));

      setSelectedPatient({
        id: found.id || found.patientId || "",
        patientCode: found.patientCode || found.code || "",
        name: patientName,
        mobile: found.mobile || found.phone || "",
        age: found.age || "",
        gender: found.gender || "",
        department: found.department || found.dept || "",
      });

      showToast("Patient found");
    } catch (error) {
      showToast(error.message || "Patient not found", "error");
    }
  };

  const deliverMedicine = async () => {
    if (!deliveryForm.patientName || deliveryItems.length === 0) {
      showToast("Please add patient and at least one medicine", "error");
      return;
    }

    const totalAmount = deliveryItems.reduce(
      (sum, item) =>
        sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
      0,
    );
    const parsedPatientId = Number(deliveryForm.patientId);
    const resolvedPatientId = Number.isFinite(parsedPatientId)
      ? parsedPatientId
      : null;
    const medicineSummary = deliveryItems
      .map((item) => `${item.medicineName} x ${item.quantity}`)
      .join(", ");

    try {
      if (deliveryForm.paymentMode === "Online") {
        setPendingOnlineDelivery({
          deliveryItemsSnapshot: deliveryItems.map((item) => ({ ...item })),
          patientName: deliveryForm.patientName,
          patientMobile: deliveryForm.patientMobile,
          patientId: resolvedPatientId,
          medicineSummary,
          totalAmount,
        });

        navigation.navigate("RazorpayPayment", {
          patientId: resolvedPatientId,
          patientName: deliveryForm.patientName,
          mobile: deliveryForm.patientMobile,
          amount: totalAmount,
          purpose: `Pharmacy Delivery - ${medicineSummary}`,
          paymentMode: "Online",
          incomeSource: "Pharmacy",
          successRoute: "Pharmacy",
          successParams: { paymentDone: true },
        });
        return;
      } else {
        await finalizeDelivery({
          deliveryItemsSnapshot: deliveryItems,
          patientName: deliveryForm.patientName,
          patientMobile: deliveryForm.patientMobile,
          patientId: resolvedPatientId,
          paymentMode: "Cash",
          paymentStatus: "Paid",
          medicineSummary,
          totalAmount,
        });
      }

      setReceipt({
        patientName: deliveryForm.patientName,
        patientMobile: deliveryForm.patientMobile,
        medicineSummary,
        items: deliveryItems.map((item) => ({ ...item })),
        totalAmount,
        paymentMode: deliveryForm.paymentMode,
      });

      showToast("Medicine delivered successfully");
      clearDeliveryForm();
      await loadPharmacyData();
      setTab("Inventory");
    } catch (error) {
      showToast(
        error.description || error.message || "Delivery failed",
        "error",
      );
    }
  };

  const searchStock = async () => {
    if (!stockSearch.trim()) {
      showToast("Enter medicine name or code", "error");
      return;
    }

    try {
      const data = await pharmacyApi.searchDrugs(stockSearch.trim());
      setStockResults(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast(error.message || "Stock search failed", "error");
    }
  };

  const filteredInventory = medList.filter((item) =>
    `${item.name} ${item.genericName} ${item.drugCode}`
      .toLowerCase()
      .includes(inventorySearch.toLowerCase()),
  );

  const lowStockInventory = filteredInventory.filter((item) => {
    const stock = Number(item.stock || 0);
    const reorderLevel = Number(item.reorderLevel || 10);
    return stock < Math.max(50, reorderLevel);
  });

  const expiringInventory = filteredInventory.filter((item) => {
    if (!item.expiry) return false;

    const parts = String(item.expiry).split("/");
    if (parts.length !== 2) return false;

    const month = Number(parts[0]);
    const year = Number(parts[1]);
    if (!month || !year) return false;

    const expiryDate = new Date(year, month - 1, 1);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const threshold = new Date(now.getFullYear(), now.getMonth() + 2, 1);

    return expiryDate >= startOfMonth && expiryDate <= threshold;
  });

  const deliveryTotalAmount = deliveryItems.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );

  const statDetailData = useMemo(
    () => ({
      totalMeds: {
        title: "Total Medicines",
        count: medList.length,
        items: medList.slice(0, 12).map((item) => ({
          primary: item.name,
          secondary: `${item.drugCode || "No code"} | Stock: ${
            item.stock || 0
          } | Expiry: ${item.expiry || "N/A"}`,
        })),
      },
      lowStock: {
        title: "Low Stock Medicines",
        count: lowStockInventory.length,
        items: lowStockInventory.map((item) => ({
          primary: item.name,
          secondary: `${item.drugCode || "No code"} | Stock: ${
            item.stock || 0
          } | Reorder: ${item.reorderLevel || 10}`,
        })),
      },
      expiring: {
        title: "Expiring Medicines",
        count: expiringInventory.length,
        items: expiringInventory.map((item) => ({
          primary: item.name,
          secondary: `${item.drugCode || "No code"} | Expiry: ${
            item.expiry || "N/A"
          } | Stock: ${item.stock || 0}`,
        })),
      },
      delivered: {
        title: "Delivered Medicines",
        count: deliveryList.length,
        items: deliveryList.map((item) => ({
          primary: `${item.medicineName || "Medicine"} x ${item.quantity || 0}`,
          secondary: `${item.patientName || "Patient"} | ${
            item.deliveryNo || "No delivery no"
          } | ${item.paymentMode || "Cash"}`,
        })),
      },
    }),
    [medList, lowStockInventory, expiringInventory, deliveryList],
  );

  const finalizeDelivery = async ({
    deliveryItemsSnapshot,
    patientName,
    patientMobile,
    patientId,
    paymentMode,
    paymentStatus,
    razorpayPaymentId = "",
    medicineSummary,
    totalAmount,
  }) => {
    for (const item of deliveryItemsSnapshot) {
      await pharmacyApi.createDelivery({
        patientId,
        patientName,
        patientMobile,
        drugId: Number(item.drugId),
        quantity: Number(item.quantity),
        paymentMode,
        paymentStatus,
        razorpayPaymentId,
      });
    }

    await financeApi.createBill({
      patientId,
      patient: patientName,
      services: `Pharmacy: ${medicineSummary}`,
      amount: totalAmount,
      mode: paymentMode,
      status: paymentStatus,
      incomeSource: "Pharmacy",
    });
  };

  const renderInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType = "default",
  }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor="#90A4AE"
        keyboardType={keyboardType}
      />
    </View>
  );

  const renderPickerButtons = (label, options, value, onSelect) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {options.map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.chip, value === item && styles.chipActive]}
            onPress={() => onSelect(item)}
          >
            <Text
              style={[styles.chipText, value === item && styles.chipTextActive]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.screenHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
          activeOpacity={0.85}
        >
          <Text style={styles.backButtonText}>{"<"}</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.screenTitle}>Pharmacy</Text>
          <Text style={styles.screenSubtitle}>
            Manage medicines, delivery, and stock levels
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <TouchableOpacity
          style={styles.statTouchable}
          onPress={() => setDetailPopup("totalMeds")}
        >
          <StatCard
            label="Total Meds"
            value={stats.totalMeds}
            icon="💊"
            color={Colors.teal}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.statTouchable}
          onPress={() => setDetailPopup("lowStock")}
        >
          <StatCard
            label="Low Stock"
            value={stats.lowStock}
            icon="⚠️"
            color={Colors.warning}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.statTouchable}
          onPress={() => setDetailPopup("expiring")}
        >
          <StatCard
            label="Expiring"
            value={stats.expiring}
            icon="📅"
            color={Colors.danger}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.statTouchable}
          onPress={() => setDetailPopup("delivered")}
        >
          <StatCard
            label="Delivered"
            value={stats.delivered}
            icon="✅"
            color={Colors.success}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        {["Inventory", "Add Medicine", "Delivery", "Stock"].map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.tab, tab === item && styles.tabActive]}
            onPress={() => setTab(item)}
          >
            <Text
              style={[styles.tabText, tab === item && styles.tabTextActive]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.teal} />
          <Text style={styles.loadingText}>Loading pharmacy...</Text>
        </View>
      ) : (
        <>
          {tab === "Inventory" && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.searchBar}>
                <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search medicines..."
                  value={inventorySearch}
                  onChangeText={setInventorySearch}
                  placeholderTextColor="#90A4AE"
                />
              </View>

              <SectionHeader
                title={`${filteredInventory.length} Medicines`}
                action="+ Add"
                onAction={() => setTab("Add Medicine")}
              />

              {filteredInventory.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No medicines found</Text>
                </Card>
              ) : (
                filteredInventory.map((item) => (
                  <Card key={item.id} style={styles.medCard}>
                    <View style={styles.medTop}>
                      <Text style={styles.medName}>{item.name}</Text>
                      <StatusBadge status={item.status} />
                    </View>

                    <Text style={styles.medCode}>
                      {item.drugCode} • {item.genericName}
                    </Text>

                    <View style={styles.medRow}>
                      <Text style={styles.medMeta}>🏷 {item.category}</Text>
                      <Text style={styles.medMeta}>
                        📦 {item.stock} {item.unit}
                      </Text>
                      <Text style={styles.medMeta}>₹{item.price || 0}</Text>
                      <Text style={styles.medMeta}>
                        📅 {item.expiry || "-"}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => setDeleteTarget(item)}
                    >
                      <Text style={styles.deleteText}>Delete Medicine</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.updateBtn}
                      onPress={() => openStockUpdate(item)}
                    >
                      <Text style={styles.updateText}>Update Stock</Text>
                    </TouchableOpacity>
                  </Card>
                ))
              )}

              <SectionHeader
                title={`Low Stock Medicines (${lowStockInventory.length})`}
              />
              {lowStockInventory.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    No low stock medicines found
                  </Text>
                </Card>
              ) : (
                lowStockInventory.slice(0, 6).map((item) => (
                  <Card key={`low-${item.id}`} style={styles.medCard}>
                    <View style={styles.medTop}>
                      <Text style={styles.medName}>{item.name}</Text>
                      <StatusBadge status="Low Stock" />
                    </View>
                    <Text style={styles.medCode}>
                      {item.drugCode} • {item.genericName}
                    </Text>
                    <Text style={styles.medMeta}>
                      Stock: {item.stock} {item.unit}
                    </Text>
                  </Card>
                ))
              )}

              <SectionHeader
                title={`Expiring Medicines (${expiringInventory.length})`}
              />
              {expiringInventory.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    No expiring medicines found
                  </Text>
                </Card>
              ) : (
                expiringInventory.slice(0, 6).map((item) => (
                  <Card key={`exp-${item.id}`} style={styles.medCard}>
                    <View style={styles.medTop}>
                      <Text style={styles.medName}>{item.name}</Text>
                      <StatusBadge status="Expiring" />
                    </View>
                    <Text style={styles.medCode}>
                      {item.drugCode} • {item.genericName}
                    </Text>
                    <Text style={styles.medMeta}>
                      Expiry: {item.expiry || "-"}
                    </Text>
                  </Card>
                ))
              )}

              {stockUpdateTarget ? (
                <Card style={styles.formCard}>
                  <Text style={styles.formTitle}>Update Medicine Stock</Text>
                  <Text style={styles.stockLine}>
                    {stockUpdateTarget.name}
                    {stockUpdateTarget.drugCode
                      ? ` • ${stockUpdateTarget.drugCode}`
                      : ""}
                  </Text>
                  <Text style={styles.stockLine}>
                    Current stock: {stockUpdateTarget.stock}{" "}
                    {stockUpdateTarget.unit}
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={stockUpdateValue}
                    onChangeText={setStockUpdateValue}
                    keyboardType="numeric"
                    placeholder="Enter new stock quantity"
                    placeholderTextColor="#90A4AE"
                  />
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={saveStockUpdate}
                  >
                    <Text style={styles.saveText}>Save Stock Update</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deleteBtn, { marginTop: 10 }]}
                    onPress={() => setStockUpdateTarget(null)}
                  >
                    <Text style={styles.deleteText}>Cancel</Text>
                  </TouchableOpacity>
                </Card>
              ) : null}

              <View style={{ height: 30 }} />
            </ScrollView>
          )}

          {tab === "Add Medicine" && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <Card style={styles.formCard}>
                <Text style={styles.formTitle}>Add Medicine to Pharmacy</Text>

                {renderInput({
                  label: "Brand Name *",
                  value: medicineForm.name,
                  onChangeText: (v) => setMed("name", v),
                  placeholder: "Dolo 650",
                })}

                {renderInput({
                  label: "Generic Name *",
                  value: medicineForm.genericName,
                  onChangeText: (v) => setMed("genericName", v),
                  placeholder: "Paracetamol",
                })}

                {renderPickerButtons(
                  "Category *",
                  CATEGORIES,
                  medicineForm.category,
                  (v) => setMed("category", v),
                )}

                {renderPickerButtons(
                  "Dosage Form *",
                  DOSAGE_FORMS,
                  medicineForm.dosageForm,
                  (v) => setMed("dosageForm", v),
                )}

                {renderInput({
                  label: "Strength",
                  value: medicineForm.strength,
                  onChangeText: (v) => setMed("strength", v),
                  placeholder: "650mg",
                })}

                {renderPickerButtons(
                  "Inventory Unit *",
                  UNITS,
                  medicineForm.unit,
                  (v) => setMed("unit", v),
                )}

                {renderInput({
                  label: "Purchase Price",
                  value: medicineForm.purchasePrice,
                  onChangeText: (v) => setMed("purchasePrice", v),
                  keyboardType: "numeric",
                })}

                {renderInput({
                  label: "Selling Price *",
                  value: medicineForm.price,
                  onChangeText: (v) => setMed("price", v),
                  keyboardType: "numeric",
                })}

                {renderInput({
                  label: "Batch Number",
                  value: medicineForm.batchNumber,
                  onChangeText: (v) => setMed("batchNumber", v),
                })}

                {renderInput({
                  label: "Manufacturer Name",
                  value: medicineForm.manufacturerName,
                  onChangeText: (v) => setMed("manufacturerName", v),
                })}

                {renderInput({
                  label: "Expiry Date",
                  value: medicineForm.expiry,
                  onChangeText: (v) => setMed("expiry", v),
                  placeholder: "MM/YYYY",
                })}

                {renderInput({
                  label: "Stock Quantity *",
                  value: medicineForm.stock,
                  onChangeText: (v) => setMed("stock", v),
                  keyboardType: "numeric",
                })}

                {renderInput({
                  label: "Reorder Level",
                  value: medicineForm.reorderLevel,
                  onChangeText: (v) => setMed("reorderLevel", v),
                  keyboardType: "numeric",
                })}

                {renderInput({
                  label: "Rack Location",
                  value: medicineForm.rackLocation,
                  onChangeText: (v) => setMed("rackLocation", v),
                  placeholder: "A-12",
                })}

                <TouchableOpacity style={styles.saveBtn} onPress={saveMedicine}>
                  <Text style={styles.saveText}>Save Medicine</Text>
                </TouchableOpacity>
              </Card>

              <View style={{ height: 30 }} />
            </ScrollView>
          )}

          {tab === "Delivery" && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <Card style={styles.formCard}>
                <Text style={styles.formTitle}>
                  Medicine Delivery to Patient
                </Text>

                <View style={styles.inlineRow}>
                  <View style={{ flex: 1 }}>
                    {renderInput({
                      label: "Patient ID / Name / Code *",
                      value: deliveryForm.patientId,
                      onChangeText: (v) => setDelivery("patientId", v),
                      placeholder: "Search by name, ID, or code",
                    })}
                  </View>

                  <TouchableOpacity
                    style={styles.smallBtn}
                    onPress={searchPatient}
                  >
                    <Text style={styles.smallBtnText}>Search</Text>
                  </TouchableOpacity>
                </View>

                {selectedPatient ? (
                  <View style={styles.selectedPatientBox}>
                    <Text style={styles.selectedTitle}>
                      {selectedPatient.name}
                    </Text>
                    <Text style={styles.selectedMeta}>
                      ID: {selectedPatient.id || "-"}{" "}
                      {selectedPatient.patientCode
                        ? `• Code: ${selectedPatient.patientCode}`
                        : ""}
                    </Text>
                    <Text style={styles.selectedMeta}>
                      Mobile: {selectedPatient.mobile || "-"}
                    </Text>
                    <Text style={styles.selectedMeta}>
                      {selectedPatient.department
                        ? `Dept: ${selectedPatient.department}`
                        : "Dept: -"}
                      {selectedPatient.age
                        ? ` • Age: ${selectedPatient.age}`
                        : ""}
                      {selectedPatient.gender
                        ? ` • Gender: ${selectedPatient.gender}`
                        : ""}
                    </Text>
                  </View>
                ) : null}

                {renderInput({
                  label: "Patient Name *",
                  value: deliveryForm.patientName,
                  onChangeText: (v) => setDelivery("patientName", v),
                })}

                {renderInput({
                  label: "Patient Mobile",
                  value: deliveryForm.patientMobile,
                  onChangeText: (v) => setDelivery("patientMobile", v),
                  keyboardType: "phone-pad",
                })}

                <View style={styles.inlineRow}>
                  <View style={{ flex: 1 }}>
                    {renderInput({
                      label: "Medicine Name / Code *",
                      value: deliveryForm.medicineQuery,
                      onChangeText: (v) => setDelivery("medicineQuery", v),
                      placeholder: "Dolo or DRG-00001",
                    })}
                  </View>

                  <TouchableOpacity
                    style={styles.smallBtn}
                    onPress={searchMedicineForDelivery}
                  >
                    <Text style={styles.smallBtnText}>Find</Text>
                  </TouchableOpacity>
                </View>

                {deliveryForm.medicineName ? (
                  <View style={styles.selectedMedicineBox}>
                    <Text style={styles.selectedTitle}>
                      {deliveryForm.medicineName}
                    </Text>
                    <Text style={styles.selectedMeta}>
                      Code: {deliveryForm.drugCode}
                    </Text>
                    <Text style={styles.selectedMeta}>
                      Stock: {deliveryForm.availableStock}
                    </Text>
                    <Text style={styles.selectedMeta}>
                      Price: ₹{deliveryForm.unitPrice}
                    </Text>
                  </View>
                ) : null}

                {renderInput({
                  label: "Quantity (tablets / units) *",
                  value: deliveryForm.quantity,
                  onChangeText: (v) => setDelivery("quantity", v),
                  keyboardType: "numeric",
                })}

                <Text style={styles.helperText}>
                  Enter how many tablets or units are needed, then add them to
                  the delivery list.
                </Text>

                <TouchableOpacity
                  style={styles.addItemBtn}
                  onPress={addMedicineToDelivery}
                >
                  <Text style={styles.saveText}>Add Medicine to List</Text>
                </TouchableOpacity>

                {deliveryItems.length > 0 ? (
                  <View style={styles.cartBox}>
                    <Text style={styles.formTitle}>Delivery Medicines</Text>
                    {deliveryItems.map((item, index) => (
                      <View
                        key={`${item.drugId}-${index}`}
                        style={styles.cartItem}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={styles.selectedTitle}>
                            {item.medicineName}
                          </Text>
                          <Text style={styles.selectedMeta}>
                            Code: {item.drugCode || "-"} • Qty: {item.quantity}
                          </Text>
                          <Text style={styles.selectedMeta}>
                            ₹{item.unitPrice} each • Total ₹
                            {item.quantity * item.unitPrice}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.removeBtn}
                          onPress={() => removeDeliveryItem(index)}
                        >
                          <Text style={styles.removeText}>Remove</Text>
                        </TouchableOpacity>
                      </View>
                    ))}

                    <View style={styles.totalBox}>
                      <Text style={styles.totalLabel}>Total Amount</Text>
                      <Text style={styles.totalValue}>
                        ₹{deliveryTotalAmount}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.totalBox}>
                    <Text style={styles.totalLabel}>Total Amount</Text>
                    <Text style={styles.totalValue}>
                      ₹
                      {Number(deliveryForm.quantity || 0) *
                        Number(deliveryForm.unitPrice || 0)}
                    </Text>
                  </View>
                )}

                {renderPickerButtons(
                  "Payment Mode *",
                  ["Cash", "Online"],
                  deliveryForm.paymentMode,
                  (v) => setDelivery("paymentMode", v),
                )}

                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={deliverMedicine}
                >
                  <Text style={styles.saveText}>
                    {deliveryForm.paymentMode === "Online"
                      ? "Pay Online & Deliver"
                      : "Deliver Medicine"}
                  </Text>
                </TouchableOpacity>
              </Card>

              <SectionHeader title="Recent Deliveries" />

              {deliveryList.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No deliveries found</Text>
                </Card>
              ) : (
                deliveryList.slice(0, 10).map((item) => (
                  <Card key={item.id} style={styles.deliveryCard}>
                    <Text style={styles.medName}>{item.deliveryNo}</Text>
                    <Text style={styles.medCode}>
                      {item.patientName} • {item.medicineName}
                    </Text>
                    <Text style={styles.medMeta}>
                      Qty: {item.quantity} • ₹{item.totalAmount} •{" "}
                      {item.paymentMode}
                    </Text>
                    <StatusBadge status={item.paymentStatus} />
                  </Card>
                ))
              )}

              <View style={{ height: 30 }} />
            </ScrollView>
          )}

          {tab === "Stock" && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <Card style={styles.formCard}>
                <Text style={styles.formTitle}>Medicine Stock Search</Text>

                <View style={styles.inlineRow}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Search medicine number or name"
                    value={stockSearch}
                    onChangeText={setStockSearch}
                    placeholderTextColor="#90A4AE"
                  />

                  <TouchableOpacity
                    style={styles.smallBtn}
                    onPress={searchStock}
                  >
                    <Text style={styles.smallBtnText}>Search</Text>
                  </TouchableOpacity>
                </View>
              </Card>

              {stockResults.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    Search medicine to view stock
                  </Text>
                </Card>
              ) : (
                stockResults.map((item) => (
                  <Card key={item.id} style={styles.medCard}>
                    <View style={styles.medTop}>
                      <Text style={styles.medName}>{item.name}</Text>
                      <StatusBadge status={item.status} />
                    </View>

                    <Text style={styles.medCode}>
                      {item.drugCode} • {item.genericName}
                    </Text>

                    <Text style={styles.stockLine}>
                      Category: {item.category}
                    </Text>
                    <Text style={styles.stockLine}>
                      Dosage: {item.dosageForm}
                    </Text>
                    <Text style={styles.stockLine}>
                      Strength: {item.strength || "-"}
                    </Text>
                    <Text style={styles.stockLine}>
                      Stock: {item.stock} {item.unit}
                    </Text>
                    <Text style={styles.stockLine}>
                      Price: ₹{item.price || 0}
                    </Text>
                    <Text style={styles.stockLine}>
                      Batch: {item.batchNumber || "-"}
                    </Text>
                    <Text style={styles.stockLine}>
                      Manufacturer: {item.manufacturerName || "-"}
                    </Text>
                    <Text style={styles.stockLine}>
                      Expiry: {item.expiry || "-"}
                    </Text>
                    <Text style={styles.stockLine}>
                      Rack: {item.rackLocation || "-"}
                    </Text>
                  </Card>
                ))
              )}

              <View style={{ height: 30 }} />
            </ScrollView>
          )}
        </>
      )}

      <ConfirmDialog
        visible={!!deleteTarget}
        title="Delete Medicine"
        message={
          deleteTarget
            ? `Delete ${deleteTarget.name} from pharmacy inventory?`
            : ""
        }
        onConfirm={deleteMedicine}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Delete"
        confirmColor={Colors.danger}
      />

      <ConfirmDialog
        visible={!!receipt}
        title="Delivery Receipt"
        message={
          receipt
            ? `${receipt.patientName}\n${receipt.patientMobile || ""}\n${receipt.items?.map((item) => `${item.medicineName} x ${item.quantity}`).join("\n") || receipt.medicineSummary}\nTotal ₹${receipt.totalAmount}\n${receipt.paymentMode}`
            : ""
        }
        onConfirm={() => setReceipt(null)}
        onCancel={() => setReceipt(null)}
        confirmLabel="Close"
        confirmColor={Colors.primary}
      />

      <Modal
        visible={!!detailPopup}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailPopup(null)}
      >
        <View style={styles.popupOverlay}>
          <View style={styles.popupCard}>
            <View style={styles.popupHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.popupTitle}>
                  {detailPopup ? statDetailData[detailPopup]?.title : "Details"}
                </Text>
                <Text style={styles.popupSub}>
                  {detailPopup
                    ? `${statDetailData[detailPopup]?.count || 0} records`
                    : ""}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setDetailPopup(null)}>
                <Text style={styles.popupClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {(detailPopup ? statDetailData[detailPopup]?.items : []).length === 0 ? (
                <Text style={styles.popupEmpty}>No records found</Text>
              ) : (
                (detailPopup ? statDetailData[detailPopup]?.items : []).map(
                  (item, index) => (
                    <View key={`${detailPopup}-${index}`} style={styles.popupRow}>
                      <Text style={styles.popupRowTitle}>{item.primary}</Text>
                      <Text style={styles.popupRowMeta}>{item.secondary}</Text>
                    </View>
                  ),
                )
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  statsRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  statTouchable: {
    flex: 1,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 4,
    marginBottom: 8,
    ...Shadows.card,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: Colors.teal,
  },
  tabText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 70,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.textSecondary,
    fontWeight: "700",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    ...Shadows.card,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  medCard: {
    padding: 12,
  },
  medTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  medName: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.textPrimary,
    flex: 1,
  },
  medCode: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  medRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
  },
  medMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginRight: 12,
    marginTop: 2,
  },
  deleteBtn: {
    marginTop: 10,
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: "center",
  },
  deleteText: {
    color: Colors.danger,
    fontWeight: "800",
  },
  updateBtn: {
    marginTop: 8,
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  updateText: {
    color: Colors.teal,
    fontWeight: "800",
  },
  formCard: {
    padding: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  field: {
    marginBottom: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: "800",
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
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: Colors.white,
  },
  chipActive: {
    backgroundColor: Colors.teal,
    borderColor: Colors.teal,
  },
  chipText: {
    color: Colors.textSecondary,
    fontWeight: "700",
    fontSize: 12,
  },
  chipTextActive: {
    color: "#fff",
  },
  saveBtn: {
    backgroundColor: Colors.teal,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  saveText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 15,
  },
  addItemBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  smallBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 13,
  },
  smallBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
  selectedMedicineBox: {
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  cartBox: {
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E6EAF5",
  },
  removeBtn: {
    backgroundColor: "#FDEDED",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  removeText: {
    color: Colors.danger,
    fontWeight: "800",
    fontSize: 12,
  },
  selectedPatientBox: {
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  selectedTitle: {
    color: Colors.textPrimary,
    fontWeight: "900",
    fontSize: 15,
  },
  selectedMeta: {
    color: Colors.textSecondary,
    fontWeight: "700",
    fontSize: 12,
    marginTop: 3,
  },
  totalBox: {
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  totalLabel: {
    color: Colors.textSecondary,
    fontWeight: "700",
    fontSize: 12,
  },
  totalValue: {
    color: Colors.primary,
    fontWeight: "900",
    fontSize: 22,
    marginTop: 3,
  },
  helperText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    marginTop: -6,
    marginBottom: 12,
  },
  deliveryCard: {
    padding: 12,
  },
  emptyCard: {
    padding: 18,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontWeight: "700",
    textAlign: "center",
  },
  stockLine: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
    fontWeight: "600",
  },
  popupOverlay: {
    flex: 1,
    backgroundColor: "rgba(4, 18, 44, 0.55)",
    justifyContent: "center",
    padding: 20,
  },
  popupCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    maxHeight: "78%",
    ...Shadows.card,
  },
  popupHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  popupTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: Colors.textPrimary,
  },
  popupSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  popupClose: {
    fontSize: 18,
    fontWeight: "900",
    color: Colors.textSecondary,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  popupRow: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#F8FAFF",
  },
  popupRowTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  popupRowMeta: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  popupEmpty: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontWeight: "700",
    paddingVertical: 18,
  },
});
