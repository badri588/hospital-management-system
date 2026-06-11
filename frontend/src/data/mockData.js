// // ─── PATIENTS ───────────────────────────────────────────────
// export const patients = [
//   { id: 'P-001', name: 'Ravi Kumar',  age: 34, gender: 'M', dept: 'Cardiology',   doctor: 'Dr. Mehta',    bed: 'C-12',  admitted: '10 May', status: 'Stable',      diagnosis: 'Hypertension, Chest Pain' },
//   { id: 'P-002', name: 'Priya S.',    age: 27, gender: 'F', dept: 'Gynecology',   doctor: 'Dr. Rao',      bed: 'G-04',  admitted: '11 May', status: 'In Progress', diagnosis: 'Anemia, Fatigue' },
//   { id: 'P-003', name: 'Arjun D.',    age: 61, gender: 'M', dept: 'Orthopedics',  doctor: 'Dr. Singh',    bed: 'O-07',  admitted: '09 May', status: 'Critical',    diagnosis: 'Fracture - Right Femur' },
//   { id: 'P-004', name: 'Sneha V.',    age: 19, gender: 'F', dept: 'General',      doctor: 'Dr. Nair',     bed: 'G-11',  admitted: '12 May', status: 'Stable',      diagnosis: 'Viral Fever' },
//   { id: 'P-005', name: 'Mohan R.',    age: 45, gender: 'M', dept: 'Neurology',    doctor: 'Dr. Joshi',    bed: 'N-03',  admitted: '08 May', status: 'Stable',      diagnosis: 'Migraine, BP' },
//   { id: 'P-006', name: 'Latha M.',    age: 53, gender: 'F', dept: 'Oncology',     doctor: 'Dr. Krishnan', bed: 'On-2',  admitted: '07 May', status: 'In Progress', diagnosis: 'Chemotherapy - Cycle 3' },
// ];

// // ─── DOCTORS ────────────────────────────────────────────────
// export const doctors = [
//   { id: 'D-01', name: 'Dr. Giri Mehta',  initials: 'AM', dept: 'Cardiology',  exp: 15, shift: '08:00–16:00', status: 'On Duty', patients: 12 },
//   { id: 'D-02', name: 'Dr. Sunita Rao',    initials: 'SR', dept: 'Gynecology',  exp: 10, shift: '09:00–17:00', status: 'On Duty', patients: 8  },
//   { id: 'D-03', name: 'Dr. Rajesh Singh',  initials: 'RS', dept: 'Orthopedics', exp: 12, shift: 'OFF TODAY',   status: 'Off',     patients: 0  },
//   { id: 'D-04', name: 'Dr. Pradeep Nair',  initials: 'PN', dept: 'General',     exp: 8,  shift: '12:00–20:00', status: 'On Duty', patients: 15 },
//   { id: 'D-05', name: 'Dr. Kavitha Joshi', initials: 'KJ', dept: 'Neurology',   exp: 20, shift: '08:00–16:00', status: 'On Duty', patients: 6  },
//   { id: 'D-06', name: 'Dr. Sathish K.',    initials: 'SK', dept: 'Oncology',    exp: 18, shift: 'OFF TODAY',   status: 'Off',     patients: 0  },
// ];

// // ─── STAFF ──────────────────────────────────────────────────
// export const staff = [
//   { id: 'N-01', name: 'Meena Kumari', role: 'Head Nurse',  dept: 'ICU',        shift: 'Morning', status: 'Active'   },
//   { id: 'N-02', name: 'Sundar Raj',   role: 'Staff Nurse', dept: 'Cardiology', shift: 'Night',   status: 'Active'   },
//   { id: 'N-03', name: 'Anitha S.',    role: 'Staff Nurse', dept: 'General',    shift: 'Evening', status: 'Active'   },
//   { id: 'H-01', name: 'Ramesh B.',    role: 'Housekeeper', dept: 'OPD Block',  shift: 'Morning', status: 'Active'   },
//   { id: 'H-02', name: 'Lakshmi P.',   role: 'Housekeeper', dept: 'ICU Block',  shift: 'Evening', status: 'Off Duty' },
//   { id: 'S-01', name: 'Venkat K.',    role: 'Security',    dept: 'Main Gate',  shift: 'Night',   status: 'Active'   },
// ];

// // ─── PHARMACY ───────────────────────────────────────────────
// export const medicines = [
//   { id: 'M-01', name: 'Paracetamol 500mg',  category: 'Analgesic',    stock: 2400, unit: 'tabs',  price: 1.50,  expiry: 'Dec 2026', status: 'In Stock'  },
//   { id: 'M-02', name: 'Amoxicillin 250mg',  category: 'Antibiotic',   stock: 380,  unit: 'caps',  price: 8.00,  expiry: 'Aug 2026', status: 'In Stock'  },
//   { id: 'M-03', name: 'Metformin 500mg',    category: 'Antidiabetic', stock: 120,  unit: 'tabs',  price: 3.20,  expiry: 'Jun 2026', status: 'Low Stock' },
//   { id: 'M-04', name: 'Atorvastatin 10mg',  category: 'Statin',       stock: 650,  unit: 'tabs',  price: 5.50,  expiry: 'Nov 2026', status: 'In Stock'  },
//   { id: 'M-05', name: 'Ceftriaxone 1g Inj', category: 'Antibiotic',   stock: 18,   unit: 'vials', price: 95.00, expiry: 'May 2026', status: 'Low Stock' },
//   { id: 'M-06', name: 'Amlodipine 5mg',     category: 'Antihyp.',     stock: 900,  unit: 'tabs',  price: 4.00,  expiry: 'Mar 2027', status: 'In Stock'  },
// ];

// export const prescriptions = [
//   { rxNo: 'Rx-441', patient: 'Ravi Kumar', doctor: 'Dr. Mehta', medicines: 'Paracetamol, Aspirin',    time: '10:22', status: 'Pending'   },
//   { rxNo: 'Rx-442', patient: 'Priya S.',   doctor: 'Dr. Rao',   medicines: 'Folic Acid, Iron Tabs',   time: '10:35', status: 'Pending'   },
//   { rxNo: 'Rx-443', patient: 'Mohan R.',   doctor: 'Dr. Joshi', medicines: 'Metformin, Atorvastatin', time: '10:41', status: 'Completed' },
// ];

// // ─── WARDS ───────────────────────────────────────────────────
// export const wards = [
//   { id: 'W-A', name: 'Ward A – General', totalBeds: 40, occupied: 32, color: '#FB8C00' },
//   { id: 'W-B', name: 'Ward B – Cardio',  totalBeds: 30, occupied: 28, color: '#E53935' },
//   { id: 'W-C', name: 'ICU',              totalBeds: 20, occupied: 18, color: '#E53935' },
//   { id: 'W-D', name: 'Ward C – Ortho',   totalBeds: 30, occupied: 22, color: '#43A047' },
//   { id: 'W-E', name: 'Gynecology',       totalBeds: 24, occupied: 20, color: '#7B1FA2' },
//   { id: 'W-F', name: 'Neurology',        totalBeds: 20, occupied: 15, color: '#00796B' },
// ];

// // ─── FINANCE ─────────────────────────────────────────────────
// export const bills = [
//   { billNo: 'B-2241', patient: 'Ravi Kumar', services: 'Consultation + ECG',  amount: 1850,  mode: 'Cash',      status: 'Paid'    },
//   { billNo: 'B-2242', patient: 'Priya S.',   services: 'OPD + Medicines',     amount: 3200,  mode: 'UPI',       status: 'Paid'    },
//   { billNo: 'B-2243', patient: 'Arjun D.',   services: 'Surgery + IPD 3d',    amount: 42000, mode: 'Insurance', status: 'Pending' },
//   { billNo: 'B-2244', patient: 'Sneha V.',   services: 'Lab Tests',           amount: 1100,  mode: 'Card',      status: 'Paid'    },
//   { billNo: 'B-2245', patient: 'Mohan R.',   services: 'MRI + Neuro Consult', amount: 8500,  mode: 'Insurance', status: 'Pending' },
// ];

// export const revenueChart = [
//   { month: 'Nov', value: 32 }, { month: 'Dec', value: 38 },
//   { month: 'Jan', value: 35 }, { month: 'Feb', value: 42 },
//   { month: 'Mar', value: 40 }, { month: 'Apr', value: 46 },
//   { month: 'May', value: 48 },
// ];

// // ─── LAB ─────────────────────────────────────────────────────
// export const labTests = [
//   { id: 'L-001', patient: 'Ravi Kumar', test: 'CBC + Lipid Profile',  priority: 'STAT',    status: 'Result Ready', time: '09:15' },
//   { id: 'L-002', patient: 'Priya S.',   test: 'Haemogram, Iron',      priority: 'Routine', status: 'Processing',   time: '09:40' },
//   { id: 'L-003', patient: 'Arjun D.',   test: 'X-Ray Right Femur',    priority: 'STAT',    status: 'Pending',      time: '10:00' },
//   { id: 'L-004', patient: 'Sneha V.',   test: 'Dengue NS1, CBC',      priority: 'Routine', status: 'Result Ready', time: '10:20' },
//   { id: 'L-005', patient: 'Mohan R.',   test: 'MRI Brain',            priority: 'STAT',    status: 'Processing',   time: '11:00' },
// ];

// // ─── HOUSEKEEPING ────────────────────────────────────────────
// export const hkZones = [
//   { id: 'HK-01', zone: 'OPD Block A',       staff: 'Ramesh B.',  status: 'Cleaned',     progress: 100 },
//   { id: 'HK-02', zone: 'ICU Unit',          staff: 'Lakshmi P.', status: 'In Progress', progress: 40  },
//   { id: 'HK-03', zone: 'Ward B (Cardio)',   staff: 'Suresh M.',  status: 'Cleaned',     progress: 100 },
//   { id: 'HK-04', zone: 'Pharmacy Area',     staff: 'Vijaya K.',  status: 'Pending',     progress: 20  },
//   { id: 'HK-05', zone: 'Emergency Dept',    staff: 'Balu S.',    status: 'Cleaned',     progress: 100 },
//   { id: 'HK-06', zone: 'Operation Theatre', staff: 'Meena R.',   status: 'In Progress', progress: 65  },
// ];

// // ─── REPORTS ─────────────────────────────────────────────────
// export const reportCards = [
//   { title: 'Hospital KPI Dashboard', icon: '📊', desc: 'Overall performance metrics' },
//   { title: 'Department Load Report', icon: '🏥', desc: 'Patient load per department' },
//   { title: 'Doctor Performance',     icon: '👨‍⚕️', desc: 'Consultations and surgeries' },
//   { title: 'Financial P&L',          icon: '💰', desc: 'Profit & loss, outstanding dues' },
//   { title: 'Pharmacy Inventory',     icon: '💊', desc: 'Stock turnover and expiry' },
//   { title: 'NABH Compliance',        icon: '📋', desc: 'Regulatory compliance reports' },
// ];

// // ─── APPOINTMENTS ────────────────────────────────────────────
// export const appointments = [
//   { id: 'A-001', patient: 'Ravi Kumar', doctor: 'Dr. Mehta',  dept: 'Cardiology',  time: '10:00', date: '20 May', status: 'Confirmed', type: 'OPD' },
//   { id: 'A-002', patient: 'Priya S.',   doctor: 'Dr. Rao',    dept: 'Gynecology',  time: '10:30', date: '20 May', status: 'Confirmed', type: 'Follow-up' },
//   { id: 'A-003', patient: 'Sneha V.',   doctor: 'Dr. Nair',   dept: 'General',     time: '11:00', date: '20 May', status: 'Pending',   type: 'OPD' },
//   { id: 'A-004', patient: 'Mohan R.',   doctor: 'Dr. Joshi',  dept: 'Neurology',   time: '14:00', date: '20 May', status: 'Confirmed', type: 'Follow-up' },
// ];
// export const patients = [
//   { id: 'P-001', name: 'Ravi Kumar', age: 34, gender: 'M', dept: 'Cardiology', doctor: 'Dr. Mehta', bed: 'C-12', admitted: '10 May', status: 'Stable', diagnosis: 'Hypertension, Chest Pain' },
//   { id: 'P-002', name: 'Priya S.', age: 27, gender: 'F', dept: 'Gynecology', doctor: 'Dr. Rao', bed: 'G-04', admitted: '11 May', status: 'In Progress', diagnosis: 'Anemia, Fatigue' },
//   { id: 'P-003', name: 'Arjun D.', age: 61, gender: 'M', dept: 'Orthopedics', doctor: 'Dr. Singh', bed: 'O-07', admitted: '09 May', status: 'Critical', diagnosis: 'Fracture - Right Femur' },
// ];

// export const doctors = [
//   { id: 'D-01', name: 'Dr. Giri Mehta', initials: 'GM', dept: 'Cardiology', exp: 15, shift: '08:00-16:00', status: 'On Duty', patients: 12 },
//   { id: 'D-02', name: 'Dr. Sunita Rao', initials: 'SR', dept: 'Gynecology', exp: 10, shift: '09:00-17:00', status: 'On Duty', patients: 8 },
//   { id: 'D-03', name: 'Dr. Rajesh Singh', initials: 'RS', dept: 'Orthopedics', exp: 12, shift: 'OFF TODAY', status: 'Off', patients: 0 },
// ];

// export const labTests = [
//   { id: 'L-001', patient: 'Ravi Kumar', test: 'CBC + Lipid Profile', priority: 'STAT', status: 'Result Ready', time: '09:15' },
//   { id: 'L-002', patient: 'Priya S.', test: 'Haemogram, Iron', priority: 'Routine', status: 'Processing', time: '09:40' },
//   { id: 'L-003', patient: 'Arjun D.', test: 'X-Ray Right Femur', priority: 'STAT', status: 'Pending', time: '10:00' },
// ];
