import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  RefreshControl,
} from "react-native";
import { Colors, Shadows } from "../theme";
import {
  Card,
  SectionHeader,
  StatusBadge,
  showToast,
} from "../components/shared";
import { appointmentApi, doctorApi } from "../services/api";

const EMPTY_FORM = {
  patientName: "",
  mobileNumber: "",
  appointmentDate: "",
  appointmentTime: "",
  doctorName: "",
  doctorDepartment: "",
  visitType: "",
  symptoms: "",
  notes: "",
};

export default function BookAppointmentScreen() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorSearch, setDoctorSearch] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [successAppointment, setSuccessAppointment] = useState(null);
  const [summary, setSummary] = useState({
    totalAppointments: 0,
    confirmed: 0,
    pending: 0,
    cancelled: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleMobileChange = (value) => {
    const digitsOnly = String(value || "")
      .replace(/\D/g, "")
      .slice(0, 10);
    setField("mobileNumber", digitsOnly);
  };

  const handleDoctorSearchChange = (value) => {
    setDoctorSearch(value);
    if (selectedDoctor && value.trim() !== String(selectedDoctor?.name || "")) {
      setSelectedDoctor(null);
      setField("doctorName", "");
      setField("doctorDepartment", "");
    }
  };

  const chooseDoctor = (doctor) => {
    setSelectedDoctor(doctor || null);
    setField("doctorName", doctor?.name || "");
    setField("doctorDepartment", doctor?.department || "");
    setDoctorSearch(doctor?.name || "");
  };

  const clearSelectedDoctor = () => {
    setSelectedDoctor(null);
    setDoctorSearch("");
    setField("doctorName", "");
    setField("doctorDepartment", "");
    setField("appointmentTime", "");
  };

  const openTimePicker = () => {
    if (!selectedDoctor) {
      showToast("Please select a doctor first", "error");
      return;
    }

    setShowTimePicker(true);
  };

  const loadAppointments = async () => {
    try {
      const [items, data, doctorData] = await Promise.all([
        appointmentApi.getAll(),
        appointmentApi.getSummary(),
        doctorApi.getAll(),
      ]);

      setAppointments(Array.isArray(items) ? items : []);
      setSummary(
        data || {
          totalAppointments: 0,
          confirmed: 0,
          pending: 0,
          cancelled: 0,
        },
      );
      setDoctors(Array.isArray(doctorData) ? doctorData : []);
    } catch (error) {
      showToast(error.message || "Failed to load appointments", "error");
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAppointments();
    setRefreshing(false);
  };

  const doctorSuggestions = useMemo(() => {
    const term = doctorSearch.trim().toLowerCase();
    if (!term || selectedDoctor) return [];

    return doctors
      .filter((doctor) => {
        const name = String(doctor?.name || "").toLowerCase();
        const id = String(doctor?.id || "").toLowerCase();
        const department = String(doctor?.department || "").toLowerCase();
        const specialization = String(
          doctor?.specialization || "",
        ).toLowerCase();
        const roomNo = String(doctor?.roomNo || "").toLowerCase();
        return [name, id, department, specialization, roomNo].some((value) =>
          value.includes(term),
        );
      })
      .slice(0, 6);
  }, [doctorSearch, doctors, selectedDoctor]);

  const formatDateValue = (date) =>
    `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}-${date.getFullYear()}`;

  const buildCalendarDays = (monthDate) => {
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
  };

  const openCalendar = () => {
    setCalendarMonth((prev) => {
      const next = new Date(prev);
      if (Number.isNaN(next.getTime())) {
        return new Date();
      }
      return next;
    });
    setShowCalendar(true);
  };

  const validate = () => {
    if (!form.patientName.trim()) return "Patient name is required.";
    if (!/^\d{10}$/.test(form.mobileNumber.trim()))
      return "Mobile number must be 10 digits.";
    if (!/^\d{2}-\d{2}-\d{4}$/.test(form.appointmentDate.trim())) {
      return "Appointment date must be in dd-mm-yyyy format.";
    }
    if (!form.appointmentTime.trim()) return "Appointment time is required.";
    if (!form.doctorName.trim()) return "Doctor name is required.";
    if (!form.visitType.trim()) return "Visit type is required.";
    if (!form.symptoms.trim()) return "Symptoms are required.";
    return "";
  };

  const availableTimeSlots = useMemo(
    () => buildTimeSlots(selectedDoctor),
    [selectedDoctor],
  );

  const upcomingDoctorAppointments = useMemo(() => {
    const doctorName = getDoctorDisplayName(selectedDoctor || form.doctorName);
    if (!doctorName) return [];

    const now = new Date();

    return appointments
      .filter((appointment) => {
        const appointmentDoctor = normalizeText(appointment?.doctorName || "");
        return appointmentDoctor === normalizeText(doctorName);
      })
      .filter((appointment) => isUpcomingAppointment(appointment, now))
      .sort((a, b) => {
        const aTime = parseAppointmentDateTime(a);
        const bTime = parseAppointmentDateTime(b);
        return (aTime?.getTime?.() || 0) - (bTime?.getTime?.() || 0);
      });
  }, [appointments, selectedDoctor, form.doctorName]);

  const submit = async () => {
    const message = validate();
    if (message) {
      showToast(message, "error");
      return;
    }

    try {
      setSubmitting(true);
      await appointmentApi.create({
        ...form,
        status: "Confirmed",
      });
      showToast("Appointment confirmed successfully");
      setSuccessAppointment({
        ...form,
        status: "Confirmed",
      });
      setForm(EMPTY_FORM);
      await loadAppointments();
    } catch (error) {
      showToast(error.message || "Appointment save failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Appointment Booking</Text>
        <Text style={styles.heroSub}>
          Book confirmed appointments with doctor search and department lookup
        </Text>
      </View>

      <View style={styles.statsRow}>
        <Stat
          label="Total"
          value={summary.totalAppointments}
          color={Colors.primary}
        />
        <Stat
          label="Confirmed"
          value={summary.confirmed}
          color={Colors.success}
        />
        <Stat label="Pending" value={summary.pending} color={Colors.warning} />
        <Stat
          label="Cancelled"
          value={summary.cancelled}
          color={Colors.danger}
        />
      </View>

      <Card style={styles.card}>
        <SectionHeader title="Book an Appointment" />

        <Field
          label="Patient Name *"
          value={form.patientName}
          onChangeText={(v) => setField("patientName", v)}
          placeholder="Full name"
        />
        <Field
          label="Mobile Number *"
          value={form.mobileNumber}
          onChangeText={handleMobileChange}
          placeholder="10 digit mobile number"
          keyboardType="phone-pad"
          maxLength={10}
        />
        <Field
          label="Appointment Date *"
          value={form.appointmentDate}
          placeholder="dd-mm-yyyy"
          editable={false}
          onPressIn={openCalendar}
          rightHint="Select"
        />
        <Text style={styles.helper}>
          Tap the field to choose a date from the calendar.
        </Text>
        <Field
          label="Appointment Time *"
          value={form.appointmentTime}
          placeholder={selectedDoctor ? "Select from clock view" : "Select doctor first"}
          editable={false}
          onPressIn={openTimePicker}
          rightHint={selectedDoctor ? "Clock" : "Doctor first"}
        />
        <Text style={styles.helper}>
          Choose a time from the selected doctor&apos;s working hours.
        </Text>

        <Field
          label="Search Doctor *"
          value={doctorSearch}
          onChangeText={handleDoctorSearchChange}
          placeholder="Search by doctor name or ID"
        />

        {!selectedDoctor && doctorSuggestions.length > 0 ? (
          <View style={styles.suggestionBox}>
            {doctorSuggestions.map((doctor) => (
              <TouchableOpacity
                key={String(doctor.id)}
                style={styles.suggestionRow}
                onPress={() => chooseDoctor(doctor)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.suggestionName}>{doctor.name}</Text>
                  <Text style={styles.suggestionMeta}>
                    ID: {doctor.id || "N/A"} - {doctor.department || "General"}{" "}
                    - {doctor.specialization || "Doctor"}
                  </Text>
                </View>
                <Text style={styles.chooseText}>Select</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {selectedDoctor ? (
          <View style={styles.selectedDoctorCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.selectedDoctorLabel}>Selected Doctor</Text>
              <Text style={styles.selectedDoctorName}>{selectedDoctor.name}</Text>
              <Text style={styles.selectedDoctorMeta}>
                {selectedDoctor.department || "General"}{" "}
                {selectedDoctor.specialization
                  ? `- ${selectedDoctor.specialization}`
                  : ""}
              </Text>
              <Text style={styles.selectedDoctorMeta}>
                Working hours: {selectedDoctor.startTime || "N/A"} -{" "}
                {selectedDoctor.endTime || "N/A"}
              </Text>
            </View>
            <TouchableOpacity onPress={clearSelectedDoctor}>
              <Text style={styles.changeDoctorText}>Change</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <Field
          label="Visit Type *"
          value={form.visitType}
          onChangeText={(v) => setField("visitType", v)}
          placeholder="New Visit / Follow-up"
        />
        <Field
          label="Symptoms *"
          value={form.symptoms}
          onChangeText={(v) => setField("symptoms", v)}
          placeholder="Fever, cough, pain..."
          multiline
        />
        <Field
          label="Notes"
          value={form.notes}
          onChangeText={(v) => setField("notes", v)}
          placeholder="Optional notes"
          multiline
        />

        <TouchableOpacity
          style={[styles.actionBtn, styles.confirmBtn]}
          onPress={submit}
          disabled={submitting}
        >
          <Text style={styles.actionText}>
            {submitting ? "Saving..." : "Confirm Booking"}
          </Text>
        </TouchableOpacity>
      </Card>

      <SectionHeader
        title={
          selectedDoctor
            ? `Upcoming Appointments for ${selectedDoctor.name}`
            : "Choose a Doctor"
        }
      />
      <Card>
        {!selectedDoctor ? (
          <Text style={styles.emptyText}>
            Select a doctor above to view that doctor&apos;s upcoming bookings.
          </Text>
        ) : upcomingDoctorAppointments.length === 0 ? (
          <Text style={styles.emptyText}>
            No upcoming appointments found for {selectedDoctor.name}.
          </Text>
        ) : (
          upcomingDoctorAppointments.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.listItem}
              activeOpacity={0.85}
              onPress={() => setSelectedAppointment(item)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.patientName}</Text>
                <Text style={styles.meta}>
                  {item.appointmentDate} at {item.appointmentTime}
                </Text>
                <Text style={styles.meta}>
                  {item.doctorName}
                  {item.doctorDepartment ? ` - ${item.doctorDepartment}` : ""}
                </Text>
                <Text style={styles.meta}>{item.visitType}</Text>
                <Text style={styles.meta}>{item.mobileNumber}</Text>
              </View>
              <StatusBadge status={item.status || "Confirmed"} />
            </TouchableOpacity>
          ))
        )}
      </Card>

      <DatePickerModal
        visible={showCalendar}
        monthDate={calendarMonth}
        onClose={() => setShowCalendar(false)}
        onMonthChange={setCalendarMonth}
        onSelect={(date) => {
          setField("appointmentDate", formatDateValue(date));
          setShowCalendar(false);
        }}
      />

      <ClockTimePickerModal
        visible={showTimePicker}
        title="Select Appointment Time"
        subtitle={
          selectedDoctor
            ? `${selectedDoctor.startTime || "09:00 AM"} - ${
                selectedDoctor.endTime || "05:00 PM"
              }`
            : ""
        }
        times={availableTimeSlots}
        onClose={() => setShowTimePicker(false)}
        onSelect={(time) => {
          setField("appointmentTime", time);
          setShowTimePicker(false);
        }}
      />

      <AppointmentDetailsModal
        visible={!!selectedAppointment}
        title="Appointment Details"
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
      />

      <AppointmentDetailsModal
        visible={!!successAppointment}
        title="Appointment Confirmed"
        appointment={successAppointment}
        onClose={() => setSuccessAppointment(null)}
      />
    </ScrollView>
  );
}

function Field({ label, rightHint, onPressIn, editable = true, ...props }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.field}
      onPress={onPressIn}
      disabled={!onPressIn}
    >
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !editable && styles.inputReadonly]}
        placeholderTextColor="#90A4AE"
        editable={editable}
        pointerEvents={onPressIn ? "none" : "auto"}
        {...props}
      />
      {rightHint ? <Text style={styles.rightHint}>{rightHint}</Text> : null}
    </TouchableOpacity>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={[styles.stat, { borderLeftColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function DatePickerModal({
  visible,
  monthDate,
  onClose,
  onMonthChange,
  onSelect,
}) {
  const days = buildMonthCells(monthDate);
  const monthLabel = monthDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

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
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => shiftMonth(-1)}>
              <Text style={styles.calendarNav}>{'<'}</Text>
            </TouchableOpacity>
            <Text style={styles.calendarTitle}>{monthLabel}</Text>
            <TouchableOpacity onPress={() => shiftMonth(1)}>
              <Text style={styles.calendarNav}>{'>'}</Text>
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
                {date ? (
                  <Text style={styles.dayText}>{date.getDate()}</Text>
                ) : null}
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

function ClockTimePickerModal({
  visible,
  title,
  subtitle,
  times,
  onClose,
  onSelect,
}) {
  const displayedTimes = times.slice(0, 24);

  const positionedTimes = displayedTimes.map((time, index) => {
    const ringIndex = index % 12;
    const ring = index < 12 ? "outer" : "inner";
    const angle = (ringIndex * 30 - 90) * (Math.PI / 180);
    const center = 160;
    const radius = ring === "outer" ? 122 : 82;
    const size = ring === "outer" ? 58 : 48;

    return {
      time,
      left: center + radius * Math.cos(angle) - size / 2,
      top: center + radius * Math.sin(angle) - size / 2,
      size,
      ring,
    };
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.timeOverlay}>
        <View style={styles.timeSheet}>
          <Text style={styles.timeTitle}>{title}</Text>
          {subtitle ? <Text style={styles.timeSubtitle}>{subtitle}</Text> : null}

          <View style={styles.clockFace}>
            <View style={styles.clockCenter}>
              <Text style={styles.clockCenterText}>Clock</Text>
              <Text style={styles.clockCenterSub}>Select time</Text>
            </View>

            {positionedTimes.map((slot) => (
              <TouchableOpacity
                key={slot.time}
                style={[
                  styles.timeChip,
                  slot.ring === "inner" ? styles.timeChipInner : styles.timeChipOuter,
                  {
                    left: slot.left,
                    top: slot.top,
                    width: slot.size,
                    height: slot.size,
                    borderRadius: slot.size / 2,
                  },
                ]}
                onPress={() => onSelect(slot.time)}
              >
                <Text
                  style={[
                    styles.timeChipText,
                    slot.ring === "inner" && styles.timeChipTextInner,
                  ]}
                  numberOfLines={2}
                >
                  {slot.time}
                </Text>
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

function AppointmentDetailsModal({ visible, title, appointment, onClose }) {
  const lines = appointment
    ? [
        `Patient: ${appointment.patientName || "N/A"}`,
        `Mobile: ${appointment.mobileNumber || "N/A"}`,
        `Date: ${appointment.appointmentDate || "N/A"}`,
        `Time: ${appointment.appointmentTime || "N/A"}`,
        `Doctor: ${appointment.doctorName || "N/A"}`,
        `Department: ${appointment.doctorDepartment || "N/A"}`,
        `Visit: ${appointment.visitType || "N/A"}`,
        `Symptoms: ${appointment.symptoms || "N/A"}`,
        `Status: ${appointment.status || "Confirmed"}`,
      ].join("\n")
    : "";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.detailOverlay}>
        <View style={styles.detailSheet}>
          <Text style={styles.detailTitle}>{title}</Text>
          <Text style={styles.detailMessage}>{lines}</Text>
          <TouchableOpacity style={styles.detailCloseBtn} onPress={onClose}>
            <Text style={styles.detailCloseText}>Close</Text>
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

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function getDoctorDisplayName(doctor) {
  if (!doctor) return "";
  if (typeof doctor === "string") return doctor.trim();
  return String(doctor.name || "").trim();
}

function parseAppointmentDateTime(appointment) {
  const dateText = String(appointment?.appointmentDate || "").trim();
  const timeText = String(appointment?.appointmentTime || "").trim();
  const dateMatch = dateText.match(/^(\d{2})-(\d{2})-(\d{4})$/);

  if (!dateMatch) return null;

  const day = Number.parseInt(dateMatch[1], 10);
  const month = Number.parseInt(dateMatch[2], 10) - 1;
  const year = Number.parseInt(dateMatch[3], 10);
  const timeMinutes = parseTimeToMinutes(timeText) ?? 0;

  if ([day, month, year].some((value) => Number.isNaN(value))) {
    return null;
  }

  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return null;

  date.setHours(Math.floor(timeMinutes / 60), timeMinutes % 60, 0, 0);
  return date;
}

function isUpcomingAppointment(appointment, now = new Date()) {
  const scheduledAt = parseAppointmentDateTime(appointment);
  if (!scheduledAt) {
    return true;
  }

  return scheduledAt.getTime() >= now.getTime();
}

function buildTimeSlots(doctor) {
  const start = parseTimeToMinutes(doctor?.startTime) ?? parseTimeToMinutes("09:00 AM");
  const end = parseTimeToMinutes(doctor?.endTime) ?? parseTimeToMinutes("05:00 PM");
  const safeStart = start ?? 540;
  let safeEnd = end ?? 1020;

  if (safeEnd <= safeStart) {
    safeEnd = safeStart + 30;
  }

  const slots = [];
  for (let minutes = safeStart; minutes <= safeEnd; minutes += 30) {
    slots.push(formatMinutesToTime(minutes));
  }

  return slots;
}

function parseTimeToMinutes(value) {
  const text = String(value || "").trim().toUpperCase();
  if (!text) return null;

  const match = text.match(/^(\d{1,2})(?::(\d{2}))?\s*([AP]M)?$/);
  if (!match) return null;

  let hour = Number.parseInt(match[1], 10);
  const minute = Number.parseInt(match[2] || "0", 10);
  const period = match[3];

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return null;
  }

  if (period) {
    if (hour === 12) {
      hour = 0;
    }
    if (period === "PM") {
      hour += 12;
    }
  }

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  return hour * 60 + minute;
}

function formatMinutesToTime(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;

  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  hero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    ...Shadows.card,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
  },
  heroSub: {
    color: "rgba(255,255,255,0.75)",
    marginTop: 4,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  stat: {
    flexGrow: 1,
    flexBasis: "48%",
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    borderLeftWidth: 4,
    ...Shadows.card,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginTop: 2,
  },
  card: {
    padding: 16,
  },
  selectedDoctorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    backgroundColor: "#EEF6FF",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#CFE2FF",
  },
  selectedDoctorLabel: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  selectedDoctorName: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginTop: 4,
  },
  selectedDoctorMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  changeDoctorText: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 12,
    paddingHorizontal: 4,
  },
  field: {
    marginBottom: 12,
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
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
  },
  inputReadonly: {
    color: Colors.textPrimary,
  },
  helper: {
    marginTop: -4,
    marginBottom: 12,
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  suggestionBox: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  suggestionMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  chooseText: {
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 12,
    marginLeft: 10,
  },
  rightHint: {
    position: "absolute",
    right: 14,
    top: 40,
    color: Colors.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  actionBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  confirmBtn: {
    backgroundColor: Colors.primaryDark,
  },
  actionText: {
    color: "#fff",
    fontWeight: "800",
  },
  emptyText: {
    textAlign: "center",
    color: Colors.textSecondary,
    paddingVertical: 12,
    fontWeight: "600",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  name: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  calendarSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    ...Shadows.card,
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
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
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  calendarCloseText: {
    color: "#fff",
    fontWeight: "800",
  },
  timeOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  timeSheet: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    alignItems: "center",
    ...Shadows.card,
  },
  timeTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  timeSubtitle: {
    marginTop: 4,
    marginBottom: 14,
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  clockFace: {
    width: 320,
    height: 320,
    position: "relative",
    borderRadius: 160,
    backgroundColor: "#F8FAFF",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    overflow: "visible",
  },
  clockCenter: {
    position: "absolute",
    left: 104,
    top: 104,
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: Colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  clockCenterText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  clockCenterSub: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },
  timeChip: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: Colors.primary,
    elevation: 2,
  },
  timeChipOuter: {
    backgroundColor: "#fff",
  },
  timeChipInner: {
    backgroundColor: "#E8F1FF",
    borderColor: "#8FB2E8",
  },
  timeChipText: {
    color: Colors.primaryDark,
    fontSize: 10,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 12,
  },
  timeChipTextInner: {
    fontSize: 9,
  },
  detailOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  detailSheet: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    ...Shadows.card,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  detailMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  detailCloseBtn: {
    marginTop: 16,
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  detailCloseText: {
    color: "#fff",
    fontWeight: "800",
  },
});
