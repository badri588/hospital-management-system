import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import { Card, showToast } from "../../components/shared";
import { admissionApi, financeApi, patientApi } from "../../services/api";

const GENDER_OPTIONS = ["Male", "Female", "Other"];
const BLOOD_GROUP_OPTIONS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const YEAR_OPTIONS = Array.from({ length: 126 }, (_, index) =>
  String(new Date().getFullYear() - index),
);

const PATIENT_FIELDS = [
  { key: "firstName", label: "First Name *" },
  { key: "lastName", label: "Last Name *" },
  {
    key: "gender",
    label: "Gender *",
    type: "select",
    placeholder: "Select gender",
    options: GENDER_OPTIONS,
  },
  {
    key: "dob",
    label: "Date of Birth",
    type: "date",
    placeholder: "Select date",
  },
  { key: "age", label: "Age *", keyboardType: "numeric", maxLength: 2 },
  {
    key: "bloodGroup",
    label: "Blood Group *",
    type: "select",
    placeholder: "Select blood group",
    options: BLOOD_GROUP_OPTIONS,
  },
  {
    key: "mobile",
    label: "Mobile Number *",
    keyboardType: "phone-pad",
    maxLength: 10,
  },
  { key: "email", label: "Email", keyboardType: "email-address" },
  {
    key: "status",
    label: "Status",
    placeholder: "Active / Admitted / Discharged",
  },
  { key: "address", label: "Address *", multiline: true },
  {
    key: "emergencyPhone",
    label: "Emergency Contact Number",
    keyboardType: "phone-pad",
    maxLength: 10,
  },
  { key: "insuranceProvider", label: "Insurance Provider" },
  { key: "policyNumber", label: "Policy Number" },
  { key: "allergies", label: "Allergies", multiline: true },
  { key: "diseases", label: "Existing Diseases", multiline: true },
  { key: "medications", label: "Current Medications", multiline: true },
];

const DEFAULT_PATIENT = {
  firstName: "",
  lastName: "",
  gender: "",
  dob: "",
  age: "",
  bloodGroup: "",
  mobile: "",
  email: "",
  status: "",
  address: "",
  emergencyPhone: "",
  insuranceProvider: "",
  policyNumber: "",
  allergies: "",
  diseases: "",
  medications: "",
};

const DEFAULT_ADMISSION = {
  opAmountFee: "",
};

export default function AddPatientScreen({ navigation, route }) {
  const isAdmitMode = route?.params?.mode === "admit";
  const [saving, setSaving] = useState(false);
  const [savedPatient, setSavedPatient] = useState(null);
  const [form, setForm] = useState(DEFAULT_PATIENT);
  const [admissionForm, setAdmissionForm] = useState(DEFAULT_ADMISSION);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [showDobCalendar, setShowDobCalendar] = useState(false);
  const [dobCalendarMonth, setDobCalendarMonth] = useState(new Date());
  const [activePicker, setActivePicker] = useState(null);

  const setPatientValue = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setAdmissionValue = (key, value) => {
    setAdmissionForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePhoneChange = (key, value) => {
    const digitsOnly = String(value || "")
      .replace(/\D/g, "")
      .slice(0, 10);
    setPatientValue(key, digitsOnly);
  };

  const handleAgeChange = (value) => {
    setPatientValue("age", String(value || "").replace(/\D/g, "").slice(0, 2));
  };

  const openDobCalendar = () => {
    const initial = parseDateValue(form.dob) || new Date();
    setDobCalendarMonth(initial);
    setShowDobCalendar(true);
  };

  const openPicker = (key) => {
    setActivePicker(key);
  };

  const validatePatient = () => {
    if (
      isBlank(form.firstName) ||
      isBlank(form.lastName) ||
      isBlank(form.gender) ||
      isBlank(form.age) ||
      isBlank(form.bloodGroup) ||
      isBlank(form.mobile) ||
      isBlank(form.address)
    ) {
      return "Please fill the required patient fields.";
    }

    if (!GENDER_OPTIONS.includes(clean(form.gender))) {
      return "Please select a valid gender.";
    }

    if (!BLOOD_GROUP_OPTIONS.includes(clean(form.bloodGroup))) {
      return "Please select a valid blood group.";
    }

    if (!isValidMobile(form.mobile)) {
      return "Mobile number must be a valid 10-digit number.";
    }

    if (!isBlank(form.dob) && !isValidDate(form.dob)) {
      return "Date of birth must be a valid date in dd-mm-yyyy format.";
    }

    if (!isBlank(form.age) && !/^\d+$/.test(clean(form.age))) {
      return "Age must be a valid number.";
    }

    if (!isBlank(form.emergencyPhone) && !isValidMobile(form.emergencyPhone)) {
      return "Emergency contact number must be a valid 10-digit number.";
    }

    return "";
  };

  const validateAdmission = () => {
    if (isBlank(admissionForm.opAmountFee)) {
      return "Please enter the OP amount fee.";
    }

    if (!/^\d+(\.\d{1,2})?$/.test(admissionForm.opAmountFee.trim())) {
      return "OP amount fee must be a valid amount.";
    }

    return "";
  };

  const hasOpPayment = !isBlank(admissionForm.opAmountFee);

  const save = async (selectedPaymentMethod = paymentMethod) => {
    const patientValidation = validatePatient();
    if (patientValidation) {
      showToast(patientValidation, "error");
      return;
    }

    if (isAdmitMode || hasOpPayment) {
      const admissionValidation = validateAdmission();
      if (admissionValidation) {
        showToast(admissionValidation, "error");
        return;
      }
    }

    try {
      setSaving(true);
      setSavedPatient(null);

      const patientPayload = {
        ...form,
        dob: formatDobForSubmit(form.dob),
      };

      if (hasOpPayment) {
        if (selectedPaymentMethod === "Online") {
          navigation.navigate("RazorpayPayment", {
            patientName: getPatientDisplayName(form),
            mobile: form.mobile,
            email: form.email,
            amount: admissionForm.opAmountFee,
            purpose: isAdmitMode ? "OP Amount Fee" : "Patient OP Amount Fee",
            paymentMode: "Online",
            incomeSource: "OP Amount",
            pendingPatientPayload: patientPayload,
            pendingAdmissionPayload: isAdmitMode
              ? {
                  admissionType: "OP",
                  department: "General",
                  wardName: "General Ward",
                  roomNumber: "",
                  bedNumber: "",
                  doctorName: "",
                  doctorCabin: "",
                  consultationType: "OP",
                  consultantFee: admissionForm.opAmountFee,
                  clinicalCondition: "Normal",
                  prescribedMedicines: "",
                  requiredTests: "",
                  operationRecommended: "No",
                  operationType: "",
                  operationTheater: "",
                  transferStatus: "Ward",
                  reason: "OP admission",
                  initialDiagnosis: "",
                }
              : null,
          });
          return;
        }

        const saved = await patientApi.create(patientPayload);
        setSavedPatient(saved);

        if (isAdmitMode) {
          await admissionApi.admit({
            patientId: saved.id,
            admissionType: "OP",
            department: "General",
            wardName: "General Ward",
            roomNumber: "",
            bedNumber: "",
            doctorName: "",
            doctorCabin: "",
            consultationType: "OP",
            consultantFee: admissionForm.opAmountFee,
            clinicalCondition: "Normal",
            prescribedMedicines: "",
            requiredTests: "",
            operationRecommended: "No",
            operationType: "",
            operationTheater: "",
            transferStatus: "Ward",
            reason: "OP admission",
            initialDiagnosis: "",
          });
        }

        await financeApi.createBill({
          patientId: saved.id,
          patient: getPatientDisplayName(saved),
          services: isAdmitMode ? "OP Amount Fee" : "Patient OP Amount Fee",
          amount: Number(admissionForm.opAmountFee),
          mode: "Cash",
          status: "Paid",
          incomeSource: "OP Amount",
        });

        showToast(
          isAdmitMode
            ? `Patient admitted successfully (${saved.patientCode || saved.id})`
            : `Patient saved and OP amount recorded (${saved.patientCode || saved.id})`,
        );
        navigation.navigate("Finance", { refreshToken: Date.now() });
        return;
      }

      const saved = await patientApi.create(patientPayload);
      setSavedPatient(saved);

      if (isAdmitMode) {
        await admissionApi.admit({
          patientId: saved.id,
          admissionType: "OP",
          department: "General",
          wardName: "General Ward",
          roomNumber: "",
          bedNumber: "",
          doctorName: "",
          doctorCabin: "",
          consultationType: "OP",
          consultantFee: admissionForm.opAmountFee,
          clinicalCondition: "Normal",
          prescribedMedicines: "",
          requiredTests: "",
          operationRecommended: "No",
          operationType: "",
          operationTheater: "",
          transferStatus: "Ward",
          reason: "OP admission",
          initialDiagnosis: "",
        });
      }

      showToast(
        isAdmitMode
          ? `Patient admitted successfully (${saved.patientCode || saved.id})`
          : `Patient added successfully (${saved.patientCode || saved.id})`,
      );

      navigation.navigate("Patients", {
        patientId: saved.id,
        patientCode: saved.patientCode,
      });
    } catch (error) {
      showToast(error.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>{"<"}</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            {isAdmitMode ? "Admit Patient" : "Add Patient"}
          </Text>
          <Text style={styles.subtitle}>
            {isAdmitMode
              ? "Create the patient profile and enter the OP amount fee"
              : "Create a new patient profile"}
          </Text>
        </View>
      </View>

      <Card style={styles.card}>
        {savedPatient && (
          <View style={styles.codeBanner}>
            <Text style={styles.codeLabel}>Unique Patient ID</Text>
            <Text style={styles.codeValue}>
              {savedPatient.patientCode ||
                `PAT-${String(savedPatient.id).padStart(4, "0")}`}
            </Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Patient Details</Text>

        {PATIENT_FIELDS.map((field) => (
          <View key={field.key} style={styles.field}>
            <Text style={styles.label}>{field.label}</Text>
            {field.type === "select" ? (
              <TouchableOpacity
                style={styles.selectField}
                activeOpacity={0.85}
                onPress={() => openPicker(field.key)}
              >
                <Text
                  style={[
                    styles.selectText,
                    isBlank(form[field.key]) && styles.selectPlaceholder,
                  ]}
                >
                  {form[field.key] || field.placeholder}
                </Text>
                <Text style={styles.selectChevron}>{">"}</Text>
              </TouchableOpacity>
            ) : field.type === "date" ? (
              <TouchableOpacity
                style={styles.selectField}
                activeOpacity={0.85}
                onPress={openDobCalendar}
              >
                <Text
                  style={[
                    styles.selectText,
                    isBlank(form[field.key]) && styles.selectPlaceholder,
                  ]}
                >
                  {form[field.key] || field.placeholder}
                </Text>
                <Text style={styles.selectChevron}>{">"}</Text>
              </TouchableOpacity>
            ) : (
              <TextInput
                style={[styles.input, field.multiline && styles.multiline]}
                placeholder={field.placeholder || field.label}
                placeholderTextColor="#90A4AE"
                value={form[field.key]}
                onChangeText={(value) => {
                  if (field.key === "mobile" || field.key === "emergencyPhone") {
                    handlePhoneChange(field.key, value);
                    return;
                  }

                  if (field.key === "age") {
                    handleAgeChange(value);
                    return;
                  }

                  setPatientValue(field.key, value);
                }}
                keyboardType={field.keyboardType || "default"}
                multiline={field.multiline}
                maxLength={field.maxLength}
              />
            )}
          </View>
        ))}

        <Text style={styles.helperText}>
          Tap the gender, date of birth, and blood group fields to choose from the list.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>
          {isAdmitMode ? "OP Amount Fee" : "OP Amount / Payment"}
        </Text>
        <Text style={styles.helperText}>
          Enter the OP amount fee and choose how the payment will be taken.
        </Text>

        <View style={styles.field}>
          <Text style={styles.label}>OP Amount Fee *</Text>
          <TextInput
            style={styles.input}
            placeholder="0 / 500 / 1200"
            placeholderTextColor="#90A4AE"
            value={admissionForm.opAmountFee}
            onChangeText={(value) =>
              setAdmissionValue(
                "opAmountFee",
                String(value || "").replace(/\D/g, "").slice(0, 5),
              )
            }
            keyboardType="numeric"
            maxLength={5}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Payment Method *</Text>
          <View style={styles.paymentChoiceRow}>
            {["Cash", "Online"].map((method) => {
              const active = paymentMethod === method;

              return (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.paymentChoice,
                    active && styles.paymentChoiceActive,
                  ]}
                  onPress={() => setPaymentMethod(method)}
                  disabled={saving}
                >
                  <Text
                    style={[
                      styles.paymentChoiceText,
                      active && styles.paymentChoiceTextActive,
                    ]}
                  >
                    {method}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.helperText}>
            Cash records the bill immediately. Online opens Razorpay and then
            takes you to Finance.
          </Text>
        </View>

        {!isAdmitMode ? (
          <TouchableOpacity
            style={[styles.button, saving && styles.disabledButton]}
            onPress={() => save()}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? "Saving..." : "Save Patient"}
            </Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={[styles.button, saving && styles.disabledButton]}
              onPress={() => save(paymentMethod)}
              disabled={saving}
            >
              <Text style={styles.buttonText}>
                {saving
                  ? "Saving..."
                  : paymentMethod === "Online"
                    ? "Pay with Razorpay"
                    : "Record Cash Payment"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.helperText}>
              After saving, online payment opens Razorpay and cash gets posted
              directly to finance.
            </Text>
          </>
        )}
      </Card>

      <OptionPickerModal
        visible={activePicker === "gender"}
        title="Select Gender"
        options={GENDER_OPTIONS}
        onClose={() => setActivePicker(null)}
        onSelect={(value) => {
          setPatientValue("gender", value);
          setActivePicker(null);
        }}
      />

      <OptionPickerModal
        visible={activePicker === "bloodGroup"}
        title="Select Blood Group"
        options={BLOOD_GROUP_OPTIONS}
        onClose={() => setActivePicker(null)}
        onSelect={(value) => {
          setPatientValue("bloodGroup", value);
          setActivePicker(null);
        }}
      />

      <DatePickerModal
        visible={showDobCalendar}
        monthDate={dobCalendarMonth}
        onClose={() => setShowDobCalendar(false)}
        onMonthChange={setDobCalendarMonth}
        onOpenMonthPicker={() => setActivePicker("dobMonth")}
        onOpenYearPicker={() => setActivePicker("dobYear")}
        activePicker={activePicker}
        onClosePicker={() => setActivePicker(null)}
        onSelectMonth={(value) => {
          const next = new Date(dobCalendarMonth);
          next.setMonth(MONTH_OPTIONS.indexOf(value));
          setDobCalendarMonth(next);
          setActivePicker(null);
        }}
        onSelectYear={(value) => {
          const next = new Date(dobCalendarMonth);
          next.setFullYear(Number.parseInt(value, 10));
          setDobCalendarMonth(next);
          setActivePicker(null);
        }}
        onSelect={(date) => {
          setPatientValue("dob", formatDateValue(date));
          setShowDobCalendar(false);
        }}
      />
    </ScrollView>
  );
}

function DatePickerModal({
  visible,
  monthDate,
  onClose,
  onMonthChange,
  onOpenMonthPicker,
  onOpenYearPicker,
  activePicker,
  onClosePicker,
  onSelectMonth,
  onSelectYear,
  onSelect,
}) {
  const monthName = monthDate.toLocaleString("default", { month: "long" });
  const yearValue = monthDate.getFullYear();
  const days = buildMonthCells(monthDate);
  const pickerOptions =
    activePicker === "dobMonth"
      ? MONTH_OPTIONS
      : activePicker === "dobYear"
        ? YEAR_OPTIONS
        : [];
  const pickerTitle =
    activePicker === "dobMonth"
      ? "Select Month"
      : activePicker === "dobYear"
        ? "Select Year"
        : "";

  const shiftMonth = (offset) => {
    const next = new Date(monthDate);
    next.setMonth(next.getMonth() + offset);
    onMonthChange(next);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.calendarSheet}>
          {activePicker ? (
            <View style={styles.inlinePickerOverlay}>
              <View style={styles.pickerSheet}>
                <Text style={styles.pickerTitle}>{pickerTitle}</Text>
                <ScrollView
                  style={styles.pickerScroll}
                  contentContainerStyle={styles.pickerScrollContent}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator
                >
                  {pickerOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={styles.optionRow}
                      onPress={() =>
                        activePicker === "dobMonth"
                          ? onSelectMonth(option)
                          : onSelectYear(option)
                      }
                    >
                      <Text style={styles.optionText}>{option}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity style={styles.pickerCloseBtn} onPress={onClosePicker}>
                  <Text style={styles.pickerCloseText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}

          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => shiftMonth(-1)}>
              <Text style={styles.calendarNav}>{"<"}</Text>
            </TouchableOpacity>
            <View style={styles.calendarHeaderCenter}>
              <TouchableOpacity onPress={onOpenMonthPicker}>
                <Text style={styles.calendarTitle}>{monthName}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onOpenYearPicker}>
                <Text style={styles.calendarSubtitle}>{yearValue}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => shiftMonth(1)}>
              <Text style={styles.calendarNav}>{">"}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <Text key={day} style={styles.weekLabel}>
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {days.map((date, index) => (
              <TouchableOpacity
                key={`${index}-${date ? date.toISOString() : "empty"}`}
                style={[styles.dayCell, !date && styles.dayCellEmpty]}
                onPress={() => date && onSelect(date)}
                disabled={!date}
              >
                {date ? <Text style={styles.dayText}>{date.getDate()}</Text> : null}
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.calendarCloseBtn} onPress={onClose}>
            <Text style={styles.calendarCloseText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function clean(value) {
  return value == null ? "" : String(value).trim();
}

function isBlank(value) {
  return clean(value) === "";
}

function isValidMobile(value) {
  return /^[6-9]\d{9}$/.test(clean(value));
}

function isValidDate(value) {
  const parsed = parseDateValue(value);
  return !!parsed;
}

function parseDateValue(value) {
  const text = clean(value);
  const match = text.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) {
    return null;
  }

  const day = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10) - 1;
  const year = Number.parseInt(match[3], 10);
  const date = new Date(year, month, day);

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatDobForSubmit(value) {
  return clean(value);
}

function formatDateValue(date) {
  return `${String(date.getDate()).padStart(2, "0")}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}-${date.getFullYear()}`;
}

function OptionPickerModal({ visible, title, options, onClose, onSelect }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.pickerSheet}>
          <Text style={styles.pickerTitle}>{title}</Text>
          <ScrollView
            style={styles.pickerScroll}
            contentContainerStyle={styles.pickerScrollContent}
            nestedScrollEnabled
            showsVerticalScrollIndicator
          >
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                style={styles.optionRow}
                onPress={() => onSelect(option)}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.pickerCloseBtn} onPress={onClose}>
            <Text style={styles.pickerCloseText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function buildMonthCells(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startDay = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startDay; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  return cells;
}

function getPatientDisplayName(patient) {
  const firstName = clean(patient?.firstName);
  const lastName = clean(patient?.lastName);
  return [firstName, lastName].filter(Boolean).join(" ").trim() || "Patient";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    marginRight: 12,
    ...Shadows.card,
  },
  backText: {
    fontSize: 24,
    color: Colors.textSecondary,
    marginTop: -2,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  subtitle: {
    marginTop: 3,
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 20,
    padding: 16,
  },
  codeBanner: {
    backgroundColor: "#EEF5FF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  codeLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  codeValue: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  helperText: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  paymentChoiceRow: {
    flexDirection: "row",
    gap: 10,
  },
  paymentChoice: {
    flex: 1,
    backgroundColor: "#F8FAFF",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  paymentChoiceActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  paymentChoiceText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  paymentChoiceTextActive: {
    color: Colors.white,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  selectField: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
  },
  selectText: {
    fontSize: 14,
    color: Colors.textPrimary,
    flex: 1,
    paddingRight: 10,
  },
  selectPlaceholder: {
    color: "#90A4AE",
  },
  selectChevron: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: "800",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 16,
  },
  pickerSheet: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    maxHeight: 520,
    ...Shadows.card,
  },
  pickerScroll: {
    maxHeight: 320,
  },
  pickerScrollContent: {
    paddingBottom: 4,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  optionRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  optionText: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  pickerCloseBtn: {
    marginTop: 14,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  pickerCloseText: {
    color: Colors.white,
    fontWeight: "800",
  },
  inlinePickerOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    elevation: 10,
    backgroundColor: "rgba(0,0,0,0.15)",
    justifyContent: "center",
    padding: 8,
  },
  calendarSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    overflow: "hidden",
    ...Shadows.card,
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  calendarHeaderCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  calendarSubtitle: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
  calendarNav: {
    fontSize: 28,
    color: Colors.primary,
    fontWeight: "700",
    paddingHorizontal: 8,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "700",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginVertical: 2,
  },
  dayCellEmpty: {
    backgroundColor: "transparent",
  },
  dayText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  calendarCloseBtn: {
    marginTop: 14,
    alignSelf: "center",
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  calendarCloseText: {
    color: Colors.white,
    fontWeight: "800",
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 14,
  },
  button: {
    marginTop: 8,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "800",
  },
});
