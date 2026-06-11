import { Platform } from "react-native";

const ENV_API_BASE_URL =
  typeof process !== "undefined"
    ? process.env?.EXPO_PUBLIC_API_BASE_URL?.trim()
    : "";

function getDefaultApiConfig() {
  if (ENV_API_BASE_URL) {
    return { url: ENV_API_BASE_URL, source: "env" };
  }

  if (Platform.OS === "web") {
    return { url: "http://192.168.0.20:8080/api", source: "web-lan-ip" };
  }

  // Default to the laptop LAN IP so a physical phone on the same Wi-Fi can connect.
  // If you are using an Android emulator, set EXPO_PUBLIC_API_BASE_URL to http://10.0.2.2:8080/api.
  return { url: "http://192.168.0.20:8080/api", source: "lan-ip-default" };
}

const { url: resolvedApiBaseUrl, source: resolvedApiBaseUrlSource } =
  getDefaultApiConfig();

export const API_BASE_URL = resolvedApiBaseUrl;
export const API_BASE_URL_SOURCE = resolvedApiBaseUrlSource;

let activeAccountKey = '';
let activeAuthToken = '';

export function setApiAccountKey(value) {
  activeAccountKey = typeof value === 'string' ? value.trim() : '';
}

export function getApiAccountKey() {
  return activeAccountKey;
}

export function setApiAuthToken(value) {
  activeAuthToken = typeof value === 'string' ? value.trim() : '';
}

export function getApiAuthToken() {
  return activeAuthToken;
}

if (typeof __DEV__ !== "undefined" && __DEV__) {
  if (API_BASE_URL_SOURCE === "lan-ip-default") {
    console.warn(
      "API_BASE_URL is using the LAN IP fallback. If your backend IP changes, set EXPO_PUBLIC_API_BASE_URL to the new address.",
    );
  }
}

async function request(endpoint, options = {}) {
  try {
    const hasBody = options.body !== undefined && options.body !== null;
    const requestHeaders = {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    };

    if (activeAccountKey) {
      requestHeaders["X-Hospital-Account"] = activeAccountKey;
    }

    if (activeAuthToken) {
      requestHeaders.Authorization = `Bearer ${activeAuthToken}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: requestHeaders,
      ...options,
    });

    const text = await response.text();
    let data = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      const message =
        data?.message ||
        data?.error ||
        `Request failed (${response.status})`;

      throw new Error(message);
    }

    return data;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("Server returned an invalid response");
    }

    throw new Error(error.message || "Server connection failed");
  }
}

export { request };

/* ================= PATIENT APIs ================= */

export const patientApi = {
  create: (patientData) =>
    request("/patients", {
      method: "POST",
      body: JSON.stringify(patientData),
    }),

  getAll: () => request("/patients"),

  getRecent: () => request("/patients/recent"),

  getById: (id) => request(`/patients/${id}`),

  getByCode: (patientCode) =>
    request(`/patients/code/${encodeURIComponent(patientCode)}`),

  lookup: (identifier) =>
    request(`/patients/lookup/${encodeURIComponent(identifier)}`),

  update: (id, patientData) =>
    request(`/patients/${id}`, {
      method: "PUT",
      body: JSON.stringify(patientData),
    }),

  delete: (id) =>
    request(`/patients/${id}`, {
      method: "DELETE",
    }),
};

/* ================= APPOINTMENT APIs ================= */

export const appointmentApi = {
  getAll: () => request("/appointments"),

  getSummary: () => request("/appointments/summary"),

  getByDoctor: (doctorName) =>
    request(`/appointments/doctor/${encodeURIComponent(doctorName)}`),

  create: (appointmentData) =>
    request("/appointments", {
      method: "POST",
      body: JSON.stringify(appointmentData),
    }),

  updateStatus: (id, status) =>
    request(`/appointments/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
};

/* ================= DASHBOARD APIs ================= */

export const dashboardApi = {
  getStats: () => request("/dashboard/stats"),
};

/* ================= ADMISSION APIs ================= */

export const admissionApi = {
  admit: (admissionData) =>
    request("/admissions", {
      method: "POST",
      body: JSON.stringify(admissionData),
    }),

  getAll: () => request("/admissions"),

  getActive: () => request("/admissions/active"),

  getActiveByPatient: (patientId) =>
    request(`/admissions/patient/${encodeURIComponent(patientId)}/active`),

  getDischarged: () => request("/admissions/discharged"),

  getById: (id) => request(`/admissions/${id}`),

  discharge: (id, dischargeData = {}) =>
    request(`/admissions/${id}/discharge`, {
      method: "POST",
      body: JSON.stringify(dischargeData),
    }),
};

/* ================= DOCTOR APIs ================= */

export const doctorApi = {
  create: (doctorData) =>
    request("/doctors", {
      method: "POST",
      body: JSON.stringify(doctorData),
    }),

  getAll: () => request("/doctors"),

  getById: (id) => request(`/doctors/${id}`),

  update: (id, doctorData) =>
    request(`/doctors/${id}`, {
      method: "PUT",
      body: JSON.stringify(doctorData),
    }),

  updateStatus: (id, status) =>
    request(`/doctors/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    request(`/doctors/${id}`, {
      method: "DELETE",
    }),
};

/* ================= NURSE APIs ================= */

export const nurseApi = {
  create: (nurseData) =>
    request("/nurses", {
      method: "POST",
      body: JSON.stringify(nurseData),
    }),

  getAll: () => request("/nurses"),

  getById: (id) => request(`/nurses/${id}`),

  update: (id, nurseData) =>
    request(`/nurses/${id}`, {
      method: "PUT",
      body: JSON.stringify(nurseData),
    }),

  updateStatus: (id, status) =>
    request(`/nurses/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    request(`/nurses/${id}`, {
      method: "DELETE",
    }),
};

/* ================= SECURITY STAFF APIs ================= */

export const securityApi = {
  create: (securityData) =>
    request("/security-staff", {
      method: "POST",
      body: JSON.stringify(securityData),
    }),

  getAll: () => request("/security-staff"),

  getById: (id) => request(`/security-staff/${id}`),

  update: (id, securityData) =>
    request(`/security-staff/${id}`, {
      method: "PUT",
      body: JSON.stringify(securityData),
    }),

  updateStatus: (id, status) =>
    request(`/security-staff/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    request(`/security-staff/${id}`, {
      method: "DELETE",
    }),
};

/* ================= CLEANING STAFF APIs ================= */

export const cleaningApi = {
  create: (cleaningData) =>
    request("/cleaning-staff", {
      method: "POST",
      body: JSON.stringify(cleaningData),
    }),

  getAll: () => request("/cleaning-staff"),

  getById: (id) => request(`/cleaning-staff/${id}`),

  update: (id, cleaningData) =>
    request(`/cleaning-staff/${id}`, {
      method: "PUT",
      body: JSON.stringify(cleaningData),
    }),

  updateStatus: (id, status) =>
    request(`/cleaning-staff/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    request(`/cleaning-staff/${id}`, {
      method: "DELETE",
    }),
};

/* ================= LAB APIs ================= */

export const labApi = {
  getCatalog: () => request("/lab/catalog"),

  searchPatientById: (patientId) =>
    request(`/lab/patients/${encodeURIComponent(patientId)}`),

  searchPatient: (identifier) =>
    request(`/lab/patients/${encodeURIComponent(identifier)}`),

  orderTest: (orderData) =>
    request("/lab/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    }),

  getOrders: () => request("/lab/orders"),

  getOrdersByPatient: (patientId) =>
    request(`/lab/orders/patient/${encodeURIComponent(patientId)}`),

  updateOrderStatus: (orderId, status) =>
    request(`/lab/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  createReport: (reportData) =>
    request("/lab/reports", {
      method: "POST",
      body: JSON.stringify(reportData),
    }),

  getReports: () => request("/lab/reports"),

  getReportsByPatient: (patientId) =>
    request(`/lab/reports/patient/${encodeURIComponent(patientId)}`),
};
/* ================= HOUSEKEEPING APIs ================= */

export const housekeepingApi = {
  assignTask: (taskData) =>
    request("/housekeeping/tasks", {
      method: "POST",
      body: JSON.stringify(taskData),
    }),

  getTasks: () => request("/housekeeping/tasks"),

  getTaskById: (id) => request(`/housekeeping/tasks/${id}`),

  updateTaskStatus: (id, status) =>
    request(`/housekeeping/tasks/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  cycleTaskStatus: (id) =>
    request(`/housekeeping/tasks/${id}/cycle-status`, {
      method: "PUT",
    }),

  deleteTask: (id) =>
    request(`/housekeeping/tasks/${id}`, {
      method: "DELETE",
    }),

  getSummary: () => request("/housekeeping/summary"),

  logMaintenance: (maintenanceData) =>
    request("/housekeeping/maintenance", {
      method: "POST",
      body: JSON.stringify(maintenanceData),
    }),

  getMaintenance: () => request("/housekeeping/maintenance"),

  updateMaintenanceStatus: (id, status) =>
    request(`/housekeeping/maintenance/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  cycleMaintenanceStatus: (id) =>
    request(`/housekeeping/maintenance/${id}/cycle-status`, {
      method: "PUT",
    }),

  deleteMaintenance: (id) =>
    request(`/housekeeping/maintenance/${id}`, {
      method: "DELETE",
    }),
};

/* ================= WARD APIs ================= */

export const wardApi = {
  getAll: () => request("/wards"),

  getById: (id) => request(`/wards/${id}`),

  create: (wardData) =>
    request("/wards", {
      method: "POST",
      body: JSON.stringify(wardData),
    }),

  update: (id, wardData) =>
    request(`/wards/${id}`, {
      method: "PUT",
      body: JSON.stringify(wardData),
    }),

  delete: (id) =>
    request(`/wards/${id}`, {
      method: "DELETE",
    }),

  getSummary: () => request("/wards/summary"),

  getTransfers: () => request("/wards/transfers"),

  getTransfersByPatient: (patientId) =>
    request(`/wards/transfers/patient/${encodeURIComponent(patientId)}`),

  transferByPatientId: (transferData) =>
    request("/wards/transfers/by-patient-id", {
      method: "POST",
      body: JSON.stringify(transferData),
    }),
};

/* ================= OPERATION THEATER APIs ================= */

export const operationApi = {
  getAll: () => request("/operations/theater"),

  getById: (id) => request(`/operations/theater/${id}`),

  create: (operationData) =>
    request("/operations/theater", {
      method: "POST",
      body: JSON.stringify(operationData),
    }),

  updateStatus: (id, status) =>
    request(`/operations/theater/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  getSummary: () => request("/operations/theater/summary"),
};

/* ================= BLOOD BANK APIs ================= */

export const bloodBankApi = {
  getStocks: () => request("/blood-bank/stocks"),

  getTransactions: () => request("/blood-bank/transactions"),

  getSummary: () => request("/blood-bank/summary"),

  donate: (payload) =>
    request("/blood-bank/donations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  exchange: (payload) =>
    request("/blood-bank/exchanges", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  requestBlood: (payload) =>
    request("/blood-bank/requests", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

/* ================= PHARMACY APIs ================= */

export const pharmacyApi = {
  getDrugs: () => request("/pharmacy/drugs"),

  createDrug: (drugData) =>
    request("/pharmacy/drugs", {
      method: "POST",
      body: JSON.stringify(drugData),
    }),

  updateDrug: (id, drugData) =>
    request(`/pharmacy/drugs/${id}`, {
      method: "PUT",
      body: JSON.stringify(drugData),
    }),

  deleteDrug: (id) =>
    request(`/pharmacy/drugs/${id}`, {
      method: "DELETE",
    }),

  searchDrugs: (query) =>
    request(`/pharmacy/drugs/search?query=${encodeURIComponent(query)}`),

  getDeliveries: () => request("/pharmacy/deliveries"),

  createDelivery: (deliveryData) =>
    request("/pharmacy/deliveries", {
      method: "POST",
      body: JSON.stringify(deliveryData),
    }),

  getStats: () => request("/pharmacy/stats"),
};

/* ================= PAYMENT APIs ================= */

export const paymentApi = {
  createOrder: (paymentData) =>
    request("/payments/create-order", {
      method: "POST",
      body: JSON.stringify(paymentData),
    }),

  verifyPayment: (verifyData) =>
    request("/payments/verify", {
      method: "POST",
      body: JSON.stringify(verifyData),
    }),

  getAll: () => request("/payments"),

  getById: (id) => request(`/payments/${id}`),

  getByPatient: (patientId) => request(`/payments/patient/${patientId}`),
};

/* ================= FINANCE APIs ================= */

export const financeApi = {
  createBill: (billData) =>
    request("/finance/bills", {
      method: "POST",
      body: JSON.stringify(billData),
    }),

  getBills: (filters) => request(buildFinanceQueryUrl("/finance/bills", filters)),

  getByBillNo: (billNo) =>
    request(`/finance/bills/${encodeURIComponent(billNo)}`),

  markPaid: (billNo) =>
    request(`/finance/bills/${encodeURIComponent(billNo)}/paid`, {
      method: "PUT",
    }),

  updateStatus: (billNo, status) =>
    request(`/finance/bills/${encodeURIComponent(billNo)}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  deleteBill: (billNo) =>
    request(`/finance/bills/${encodeURIComponent(billNo)}`, {
      method: "DELETE",
    }),

  getSummary: (filters) => request(buildFinanceQueryUrl("/finance/summary", filters)),

  getRevenueTrend: (filters) =>
    request(buildFinanceQueryUrl("/finance/revenue-trend", filters)),

  getIncomeSources: (filters) =>
    request(buildFinanceQueryUrl("/finance/income-sources", filters)),

  getReport: (filters) => request(buildFinanceQueryUrl("/finance/report", filters)),
};

/* ================= FINANCE ACCESS APIs ================= */

function buildFinanceQueryUrl(path, filters) {
  if (!filters) {
    return path;
  }

  const options =
    typeof filters === "string"
      ? { period: filters }
      : filters;

  const params = new URLSearchParams();

  if (options.period) {
    params.set("period", options.period);
  }

  if (options.dateFrom) {
    params.set("dateFrom", options.dateFrom);
  }

  if (options.dateTo) {
    params.set("dateTo", options.dateTo);
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export const financeAccessApi = {
  verifyMpin: (mpin) =>
    request("/finance/access/verify", {
      method: "POST",
      body: JSON.stringify({ mpin }),
    }),
};

export const authApi = {
  sendRegisterOtp: (phone) =>
    request("/auth/send-register-otp", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  verifyRegisterOtp: (phone, otp) =>
    request("/auth/verify-register-otp", {
      method: "POST",
      body: JSON.stringify({ phone, otp }),
    }),

  register: (data) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (identifier, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),

  sendForgotOtp: (identifier) =>
    request("/auth/send-forgot-otp", {
      method: "POST",
      body: JSON.stringify({ identifier }),
    }),

  resetPassword: (data) =>
    request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
