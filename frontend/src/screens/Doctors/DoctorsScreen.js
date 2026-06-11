import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  RefreshControl,
  Image,
  Alert,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import {
  Card,
  EmptyState,
  DutyBadge,
  SectionHeader,
  showToast,
} from "../../components/shared";
import {
  appointmentApi,
  cleaningApi,
  doctorApi,
  nurseApi,
  securityApi,
} from "../../services/api";

const DEPARTMENT_ORDER = [
  "Cardiology",
  "Gynecology",
  "Orthopedics",
  "General",
  "Neurology",
  "Oncology",
  "ENT",
  "Pediatrics",
  "ICU",
];

const TABS = ["Doctors", "Nurses", "Appointments"];

export default function DoctorsScreen({ navigation, route }) {
  const [tab, setTab] = useState("Doctors");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [securityStaff, setSecurityStaff] = useState([]);
  const [cleaningStaff, setCleaningStaff] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedAppointmentDoctor, setSelectedAppointmentDoctor] = useState(null);
  const [doctorAppointments, setDoctorAppointments] = useState([]);
  const [loadingDoctorAppointments, setLoadingDoctorAppointments] = useState(false);
  const [selectedNurse, setSelectedNurse] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const loadData = async (showRefreshState = false) => {
    try {
      if (showRefreshState) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [
        doctorData,
        nurseData,
        appointmentData,
        securityData,
        cleaningData,
      ] = await Promise.all([
        doctorApi.getAll(),
        nurseApi.getAll(),
        appointmentApi.getAll(),
        securityApi.getAll(),
        cleaningApi.getAll(),
      ]);

      setDoctors(Array.isArray(doctorData) ? doctorData : []);
      setNurses(Array.isArray(nurseData) ? nurseData : []);
      setAppointments(Array.isArray(appointmentData) ? appointmentData : []);
      setSecurityStaff(Array.isArray(securityData) ? securityData : []);
      setCleaningStaff(Array.isArray(cleaningData) ? cleaningData : []);

      if (selectedAppointmentDoctor) {
        const appointmentDataForDoctor = await appointmentApi.getByDoctor(
          selectedAppointmentDoctor.name,
        );
        setDoctorAppointments(
          Array.isArray(appointmentDataForDoctor) ? appointmentDataForDoctor : [],
        );
      }
    } catch (error) {
      showToast(error.message || "Failed to load staff data", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener("focus", () => {
      loadData(true);
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (route?.params?.refreshToken) {
      loadData(true);
    }
  }, [route?.params?.refreshToken]);

  const doctorsByDepartment = useMemo(
    () => groupByDepartment(doctors, "department"),
    [doctors],
  );
  const nursesByDepartment = useMemo(
    () => groupByDepartment(nurses, "department"),
    [nurses],
  );

  const openDoctor = (doctor) => {
    setSelectedDoctor(doctor);
  };

  const closeDoctor = () => {
    setSelectedDoctor(null);
  };

  const closeNurse = () => {
    setSelectedNurse(null);
  };

  const closeAppointment = () => {
    setSelectedAppointment(null);
  };

  const openDoctorAppointments = async (doctor) => {
    setSelectedAppointmentDoctor(doctor);
    setLoadingDoctorAppointments(true);

    try {
      const items = await appointmentApi.getByDoctor(doctor.name);
      setDoctorAppointments(Array.isArray(items) ? items : []);
      setTab("Appointments");
    } catch (error) {
      showToast(error.message || "Failed to load doctor appointments", "error");
      setDoctorAppointments([]);
    } finally {
      setLoadingDoctorAppointments(false);
    }
  };

  const closeDoctorAppointments = () => {
    setSelectedAppointmentDoctor(null);
    setDoctorAppointments([]);
  };

  const editDoctor = (doctor) => {
    closeDoctor();
    navigation.navigate("AddDoctor", {
      mode: "edit",
      doctor,
    });
  };

  const deleteDoctor = (doctor) => {
    Alert.alert(
      "Delete Doctor",
      `Delete ${doctor.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await doctorApi.delete(doctor.id);
              closeDoctor();
              showToast("Doctor deleted successfully");
              await loadData(true);
            } catch (error) {
              showToast(error.message || "Doctor delete failed", "error");
            }
          },
        },
      ],
    );
  };

  const editNurse = (nurse) => {
    closeNurse();
    navigation.navigate("AddNurse", {
      mode: "edit",
      nurse,
    });
  };

  const deleteNurse = (nurse) => {
    Alert.alert(
      "Delete Nurse",
      `Delete ${nurse.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await nurseApi.delete(nurse.id);
              closeNurse();
              showToast("Nurse deleted successfully");
              await loadData(true);
            } catch (error) {
              showToast(error.message || "Nurse delete failed", "error");
            }
          },
        },
      ],
    );
  };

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
          <Text style={styles.screenTitle}>Doctors</Text>
          <Text style={styles.screenSubtitle}>
            Manage doctors, nurses, and appointments
          </Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {TABS.map((item) => (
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
          />
        }
      >
        {loading ? (
          <Card>
            <Text style={styles.loadingText}>Loading live staff data...</Text>
          </Card>
        ) : tab === "Doctors" ? (
          <>
            <SectionHeader
              title={`${doctors.length} Doctors`}
              action="+ Add Doctor"
              onAction={() => navigation.navigate("AddDoctor")}
            />

            {doctors.length === 0 ? (
              <Card>
                <EmptyState message="No doctors found" icon="👨‍⚕️" />
              </Card>
            ) : (
              renderDepartmentSections(doctorsByDepartment, openDoctor)
            )}
          </>
        ) : tab === "Nurses" ? (
          <>
            <SectionHeader
              title={`${nurses.length} Nurses`}
              action="+ Add Nurse"
              onAction={() => navigation.navigate("AddNurse")}
            />

            {nurses.length === 0 ? (
              <Card>
                <EmptyState message="No nurses found" icon="🩺" />
              </Card>
            ) : (
              renderNurseSections(nursesByDepartment, setSelectedNurse)
            )}
          </>
        ) : (
          <>
            <SectionHeader
              title={
                selectedAppointmentDoctor
                  ? `${selectedAppointmentDoctor.name}'s Appointments`
                  : "Select a Doctor"
              }
              action="Book Appointment"
              onAction={() => navigation.navigate("Appointments")}
            />

            {!selectedAppointmentDoctor ? (
              <>
                <Card>
                  <EmptyState
                    message="Tap a doctor below to view that doctor's appointments"
                    icon="👨‍⚕️"
                  />
                </Card>
                <SectionHeader title="Doctors" />
                {doctors.length === 0 ? (
                  <Card>
                    <EmptyState message="No doctors found" icon="👨‍⚕️" />
                  </Card>
                ) : (
                  renderAppointmentDoctorSections(
                    doctorsByDepartment,
                    openDoctorAppointments,
                    appointments,
                  )
                )}
              </>
            ) : loadingDoctorAppointments ? (
              <Card>
                <Text style={styles.loadingText}>
                  Loading appointments for {selectedAppointmentDoctor.name}...
                </Text>
              </Card>
            ) : doctorAppointments.length === 0 ? (
              <Card>
                <View style={styles.doctorSelectionHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedDoctorTitle}>
                      {selectedAppointmentDoctor.name}
                    </Text>
                    <Text style={styles.selectedDoctorMeta}>
                      {selectedAppointmentDoctor.department || "General"}{" "}
                      {selectedAppointmentDoctor.specialization
                        ? `- ${selectedAppointmentDoctor.specialization}`
                        : ""}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={closeDoctorAppointments}>
                    <Text style={styles.changeDoctorLink}>Change</Text>
                  </TouchableOpacity>
                </View>
                <EmptyState
                  message={`No appointments found for ${selectedAppointmentDoctor.name}`}
                  icon="📅"
                />
              </Card>
            ) : (
              <Card>
                <View style={styles.doctorSelectionHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedDoctorTitle}>
                      {selectedAppointmentDoctor.name}
                    </Text>
                    <Text style={styles.selectedDoctorMeta}>
                      {selectedAppointmentDoctor.department || "General"}{" "}
                      {selectedAppointmentDoctor.specialization
                        ? `- ${selectedAppointmentDoctor.specialization}`
                        : ""}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={closeDoctorAppointments}>
                    <Text style={styles.changeDoctorLink}>Change</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.doctorAppointmentSummary}>
                  <Text style={styles.doctorAppointmentSummaryText}>
                    {doctorAppointments.length} appointment
                    {doctorAppointments.length === 1 ? "" : "s"} found
                  </Text>
                </View>

                {doctorAppointments.map((item, index) => (
                  <SimpleRow
                    key={String(item.id)}
                    title={item.patientName}
                    subtitle={`${item.appointmentDate} • ${item.appointmentTime} • ${item.doctorName || "Doctor N/A"}`}
                    status={item.status || "Confirmed"}
                    compact={index !== doctorAppointments.length - 1}
                    onPress={() => setSelectedAppointment(item)}
                  />
                ))}
              </Card>
            )}
          </>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>

      <Modal
        visible={!!selectedDoctor}
        transparent
        animationType="slide"
        onRequestClose={closeDoctor}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedDoctor && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>{selectedDoctor.name}</Text>
                  <TouchableOpacity onPress={closeDoctor}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                <DutyBadge
                  status={selectedDoctor.status || "Active"}
                  startTime={selectedDoctor.startTime}
                  endTime={selectedDoctor.endTime}
                />

                <View style={{ height: 12 }} />

                {selectedDoctor.profileImageUrl ? (
                  <Image
                    source={{ uri: selectedDoctor.profileImageUrl }}
                    style={styles.profilePhoto}
                  />
                ) : null}

                <DetailRow
                  label="Department"
                  value={selectedDoctor.department || "N/A"}
                />
                <DetailRow
                  label="Specialization"
                  value={selectedDoctor.specialization || "N/A"}
                />
                <DetailRow
                  label="Qualification"
                  value={selectedDoctor.qualification || "N/A"}
                />
                <DetailRow
                  label="Experience"
                  value={`${selectedDoctor.experience || "0"} years`}
                />
                <DetailRow
                  label="Consultation Fee"
                  value={selectedDoctor.consultationFee || "N/A"}
                />
                <DetailRow
                  label="Available Days"
                  value={selectedDoctor.availableDays || "N/A"}
                />
                <DetailRow
                  label="Shift"
                  value={`${selectedDoctor.startTime || "N/A"} - ${selectedDoctor.endTime || "N/A"}`}
                />
                <DetailRow
                  label="Room No"
                  value={selectedDoctor.roomNo || "N/A"}
                />

                <View style={styles.sheetActions}>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: Colors.teal },
                    ]}
                    onPress={() => editDoctor(selectedDoctor)}
                  >
                    <Text style={styles.actionBtnText}>Edit Doctor</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: Colors.error || "#E53935" },
                    ]}
                    onPress={() => deleteDoctor(selectedDoctor)}
                  >
                    <Text style={styles.actionBtnText}>Delete Doctor</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: Colors.primary },
                    ]}
                    onPress={() => {
                      closeDoctor();
                      navigation.navigate("AddPatient");
                    }}
                  >
                    <Text style={styles.actionBtnText}>Assign Patient</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!selectedNurse}
        transparent
        animationType="slide"
        onRequestClose={closeNurse}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedNurse && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>{selectedNurse.name}</Text>
                  <TouchableOpacity onPress={closeNurse}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                {selectedNurse.profileImageUrl ? (
                  <Image
                    source={{ uri: selectedNurse.profileImageUrl }}
                    style={styles.profilePhoto}
                  />
                ) : null}

                <DutyBadge
                  status={selectedNurse.status || "Active"}
                  startTime={selectedNurse.startTime}
                  endTime={selectedNurse.endTime}
                />
                <View style={{ height: 12 }} />

                <DetailRow
                  label="Department"
                  value={selectedNurse.department || "N/A"}
                />
                <DetailRow
                  label="Qualification"
                  value={selectedNurse.qualification || "N/A"}
                />
                <DetailRow
                  label="Experience"
                  value={`${selectedNurse.experience || "0"} years`}
                />
                <DetailRow
                  label="Ward"
                  value={selectedNurse.wardName || "N/A"}
                />
                <DetailRow label="Shift" value={selectedNurse.shift || "N/A"} />
                <DetailRow
                  label="Mobile"
                  value={selectedNurse.mobile || "N/A"}
                />
                <DetailRow
                  label="Duty Time"
                  value={`${selectedNurse.startTime || "N/A"} - ${selectedNurse.endTime || "N/A"}`}
                />

                <View style={styles.sheetActions}>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: Colors.teal },
                    ]}
                    onPress={() => editNurse(selectedNurse)}
                  >
                    <Text style={styles.actionBtnText}>Edit Nurse</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: Colors.error || "#E53935" },
                    ]}
                    onPress={() => deleteNurse(selectedNurse)}
                  >
                    <Text style={styles.actionBtnText}>Delete Nurse</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!selectedAppointment}
        transparent
        animationType="slide"
        onRequestClose={closeAppointment}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {selectedAppointment && (
              <>
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>
                    {selectedAppointment.patientName}
                  </Text>
                  <TouchableOpacity onPress={closeAppointment}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                <DutyBadge
                  status={selectedAppointment.status || "Confirmed"}
                  startTime={selectedAppointment.startTime}
                  endTime={selectedAppointment.endTime}
                />
                <View style={{ height: 12 }} />

                <DetailRow
                  label="Date"
                  value={selectedAppointment.appointmentDate || "N/A"}
                />
                <DetailRow
                  label="Time"
                  value={selectedAppointment.appointmentTime || "N/A"}
                />
                <DetailRow
                  label="Doctor"
                  value={selectedAppointment.doctorName || "N/A"}
                />
                <DetailRow
                  label="Department"
                  value={selectedAppointment.doctorDepartment || "N/A"}
                />
                <DetailRow
                  label="Visit Type"
                  value={selectedAppointment.visitType || "N/A"}
                />
                <DetailRow
                  label="Symptoms"
                  value={selectedAppointment.symptoms || "N/A"}
                />
                <DetailRow
                  label="Mobile"
                  value={selectedAppointment.mobileNumber || "N/A"}
                />
                <DetailRow
                  label="Notes"
                  value={selectedAppointment.notes || "N/A"}
                />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function renderDepartmentSections(grouped, onPressItem) {
  const departments = Object.keys(grouped).sort(
    (a, b) => departmentRank(a) - departmentRank(b),
  );

  return departments.map((department) => (
    <View key={department}>
      <SectionHeader title={department} />
      <Card>
        {grouped[department].map((item, index) => (
          <DoctorCard
            key={String(item.id)}
            doctor={item}
            onPress={() => onPressItem(item)}
            compact={index !== grouped[department].length - 1}
          />
        ))}
      </Card>
    </View>
  ));
}

function renderNurseSections(grouped, onPressItem) {
  const departments = Object.keys(grouped).sort(
    (a, b) => departmentRank(a) - departmentRank(b),
  );

  return departments.map((department) => (
    <View key={department}>
      <SectionHeader title={department} />
      <Card>
        {grouped[department].map((item, index) => (
          <SimpleRow
            key={String(item.id)}
            title={item.name}
            subtitle={`${item.qualification || "Qualification N/A"} • ${item.wardName || "Ward N/A"}`}
            status={item.status || "Active"}
            compact={index !== grouped[department].length - 1}
            onPress={() => onPressItem(item)}
          />
        ))}
      </Card>
    </View>
  ));
}

function renderAppointmentDoctorSections(grouped, onPressItem, appointments) {
  const departments = Object.keys(grouped).sort(
    (a, b) => departmentRank(a) - departmentRank(b),
  );

  return departments.map((department) => (
    <View key={department}>
      <SectionHeader title={department} />
      <Card>
        {grouped[department].map((item, index) => (
          <SimpleRow
            key={String(item.id)}
            title={item.name}
            subtitle={`${item.specialization || item.qualification || "Doctor"} • ${getAppointmentCount(
              appointments,
              item.name,
            )} appointments`}
            status={item.status || "Active"}
            compact={index !== grouped[department].length - 1}
            onPress={() => onPressItem(item)}
          />
        ))}
      </Card>
    </View>
  ));
}

function DoctorCard({ doctor, onPress, compact }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.row, compact && styles.rowDivider]}>
        <View style={[styles.avatar, { backgroundColor: Colors.primaryDark }]}>
          <Text style={styles.avatarText}>{getInitials(doctor.name)}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.rowTop}>
            <Text style={styles.rowTitle}>{doctor.name}</Text>
            <DutyBadge
              status={doctor.status || "Active"}
              startTime={doctor.startTime}
              endTime={doctor.endTime}
            />
          </View>
          <Text style={styles.rowMeta}>
            {doctor.specialization || doctor.qualification || "Doctor"} •{" "}
            {doctor.experience || "0"} yrs
          </Text>
          <Text style={styles.rowMeta}>
            {doctor.startTime || "N/A"} - {doctor.endTime || "N/A"} •{" "}
            {doctor.roomNo || "Room N/A"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function SimpleRow({ title, subtitle, status, startTime, endTime, compact, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.simpleRow, compact && styles.rowDivider]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowMeta}>{subtitle}</Text>
      </View>
      <DutyBadge status={status || "Active"} startTime={startTime} endTime={endTime} />
    </TouchableOpacity>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function groupByDepartment(items, key) {
  return items.reduce((accumulator, item) => {
    const department = item?.[key] || "General";
    if (!accumulator[department]) {
      accumulator[department] = [];
    }

    accumulator[department].push(item);
    return accumulator;
  }, {});
}

function departmentRank(department) {
  const index = DEPARTMENT_ORDER.indexOf(department);
  return index === -1 ? DEPARTMENT_ORDER.length + department.length : index;
}

function getInitials(name) {
  return (
    String(name || "DR")
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "DR"
  );
}

function getAppointmentCount(appointments, doctorName) {
  const target = String(doctorName || "").trim().toLowerCase();
  if (!target) return 0;

  return appointments.filter(
    (item) => String(item?.doctorName || "").trim().toLowerCase() === target,
  ).length;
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
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  doctorSelectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
    gap: 10,
  },
  selectedDoctorTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  changeDoctorLink: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "800",
    paddingTop: 2,
  },
  doctorAppointmentSummary: {
    backgroundColor: "#EEF6FF",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  doctorAppointmentSummaryText: {
    fontSize: 12,
    color: Colors.primaryDark,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  simpleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  profilePhoto: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignSelf: "center",
    marginBottom: 12,
    backgroundColor: "#EEF3FF",
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  rowMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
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
  closeBtn: {
    fontSize: 18,
    color: Colors.textSecondary,
  },
  detailRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  detailLabel: {
    width: 130,
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "700",
  },
  sheetActions: {
    marginTop: 20,
    gap: 10,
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
});
