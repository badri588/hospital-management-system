import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
} from "react-native";
import { Colors, Shadows } from "../../theme";
import {
  SectionHeader,
  Card,
  StatusBadge,
  ProgressBar,
  showToast,
} from "../../components/shared";
import {
  housekeepingApi,
  cleaningApi,
  nurseApi,
  securityApi,
} from "../../services/api";

const TASK_STATUSES = ["Pending", "In Progress", "Completed"];
const STAFF_TYPES = ["All", "Security", "Cleaning", "Nurse"];
const TASK_TEMPLATES = {
  Security: ["Gate Duty", "Visitor Check", "Patrol Round"],
  Cleaning: ["Ward Cleaning", "Floor Sanitization", "Waste Collection"],
  Nurse: ["Ward Duty", "Patient Care", "Vital Check"],
};

const HOSPITAL_PLACES = {
  Security: [
    "Main Gate",
    "Visitor Gate",
    "Parking Area",
    "Reception Lobby",
    "Emergency Gate",
    "Pharmacy Entry",
    "Ward Entry",
  ],
  Cleaning: [
    "Ward",
    "ICU",
    "Operation Theater",
    "OPD",
    "Emergency Room",
    "Reception",
    "Corridor",
    "Bathroom",
    "Staircase",
    "Waste Disposal Area",
  ],
  Nurse: [
    "Ward",
    "ICU",
    "Operation Theater",
    "Emergency Room",
    "OPD",
    "Labor Room",
    "NICU",
    "Post-Op Area",
  ],
};

const TASK_DEFAULTS = {
  Security: {
    department: "Security",
    workArea: "Main Gate",
    title: "Gate Duty",
  },
  Cleaning: {
    department: "Housekeeping",
    workArea: "Ward",
    title: "Ward Cleaning",
  },
  Nurse: {
    department: "Nursing",
    workArea: "Ward",
    title: "Ward Duty",
  },
};

const toDateKey = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const offset = parsed.getTimezoneOffset() * 60000;
  return new Date(parsed.getTime() - offset).toISOString().slice(0, 10);
};

const getTodayKey = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

const formatDateDisplay = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${day}-${month}-${year}`;
};

const parseDateInput = (value) => {
  const input = String(value || "").trim();
  const match = input.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return "";

  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
};

const getDefaultDraft = () => ({
  taskType: "Security",
  taskTitle: TASK_DEFAULTS.Security.title,
  department: TASK_DEFAULTS.Security.department,
  workArea: TASK_DEFAULTS.Security.workArea,
  staffId: "",
  staffName: "",
  staffMobile: "",
  staffLabel: "",
  status: "Pending",
  notes: "",
  zone: "",
});

const normalizeStaffMember = (member, role) => {
  if (role === "Nurse") {
    return {
      id: `nurse-${member.id}`,
      role,
      code: member.id ? `NUR-${member.id}` : "NUR-N/A",
      name: member.name || "Unnamed Nurse",
      department: member.department || "Nursing",
      workArea: member.wardName || "Ward",
      mobile: member.mobile || "",
      shift: member.shift || "",
      status: member.status || "Active",
      meta: member,
    };
  }

  if (role === "Cleaning") {
    return {
      id: `cleaning-${member.id}`,
      role,
      code:
        member.employeeId || member.id
          ? `CLN-${member.employeeId || member.id}`
          : "CLN-N/A",
      name: member.name || "Unnamed Cleaner",
      department: "Housekeeping",
      workArea: member.assignedArea || "Assigned Area",
      mobile: member.mobile || "",
      shift: member.shift || "",
      status: member.status || "Active",
      meta: member,
    };
  }

  return {
    id: `security-${member.id}`,
    role,
    code:
      member.employeeId || member.id
        ? `SEC-${member.employeeId || member.id}`
        : "SEC-N/A",
    name: member.name || "Unnamed Guard",
    department: "Security",
    workArea: member.assignedGate || "Main Gate",
    mobile: member.mobile || "",
    shift: member.shift || "",
    status: member.status || "Active",
    meta: member,
  };
};

const getTaskTitle = (item) =>
  item.taskTitle || item.zone || item.workArea || "Assigned Task";

const getTaskDepartment = (item) =>
  item.department ||
  item.assignedDepartment ||
  item.taskType ||
  "Department N/A";

const getTaskStaffName = (item) =>
  item.assignedStaffName || item.staff || "Unassigned";

const getTaskWorkArea = (item) => item.workArea || item.zone || "Work area N/A";

const getNextStatusLabel = (status) => {
  if ("Pending".toLowerCase() === String(status || "").toLowerCase()) {
    return "In Progress";
  }

  if ("In Progress".toLowerCase() === String(status || "").toLowerCase()) {
    return "Completed";
  }

  return "Pending";
};

export default function HousekeepingScreen() {
  const [tasks, setTasks] = useState([]);
  const [maintenanceItems, setMaintenanceItems] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [securityStaff, setSecurityStaff] = useState([]);
  const [cleaningStaff, setCleaningStaff] = useState([]);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [staffTypeFilter, setStaffTypeFilter] = useState("All");
  const [staffSearch, setStaffSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    formatDateDisplay(getTodayKey()),
  );
  const [refreshing, setRefreshing] = useState(false);
  const [assignDraft, setAssignDraft] = useState(getDefaultDraft());

  const loadHousekeepingData = async () => {
    try {
      const [taskData, maintenanceData, nurseData, securityData, cleaningData] =
        await Promise.all([
          housekeepingApi.getTasks(),
          housekeepingApi.getMaintenance(),
          nurseApi.getAll(),
          securityApi.getAll(),
          cleaningApi.getAll(),
        ]);

      setTasks(Array.isArray(taskData) ? taskData : []);
      setMaintenanceItems(
        Array.isArray(maintenanceData) ? maintenanceData : [],
      );
      setNurses(Array.isArray(nurseData) ? nurseData : []);
      setSecurityStaff(Array.isArray(securityData) ? securityData : []);
      setCleaningStaff(Array.isArray(cleaningData) ? cleaningData : []);
    } catch (error) {
      showToast(error.message || "Failed to load assign task data", "error");
    }
  };

  useEffect(() => {
    loadHousekeepingData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHousekeepingData();
    setRefreshing(false);
  };

  const visibleTasks = useMemo(() => {
    const dateKey = parseDateInput(selectedDate);
    if (!dateKey) return tasks;
    return tasks.filter((item) => toDateKey(item.createdAt) === dateKey);
  }, [tasks, selectedDate]);

  const visibleMaintenance = useMemo(() => {
    const dateKey = parseDateInput(selectedDate);
    if (!dateKey) return maintenanceItems;
    return maintenanceItems.filter(
      (item) => toDateKey(item.createdAt) === dateKey,
    );
  }, [maintenanceItems, selectedDate]);

  const staffDirectory = useMemo(() => {
    const normalizedNurses = nurses.map((item) =>
      normalizeStaffMember(item, "Nurse"),
    );
    const normalizedCleaning = cleaningStaff.map((item) =>
      normalizeStaffMember(item, "Cleaning"),
    );
    const normalizedSecurity = securityStaff.map((item) =>
      normalizeStaffMember(item, "Security"),
    );
    return [...normalizedNurses, ...normalizedCleaning, ...normalizedSecurity];
  }, [nurses, cleaningStaff, securityStaff]);

  const staffGroups = useMemo(() => {
    return {
      Security: staffDirectory.filter((item) => item.role === "Security"),
      Nurse: staffDirectory.filter((item) => item.role === "Nurse"),
      Cleaning: staffDirectory.filter((item) => item.role === "Cleaning"),
    };
  }, [staffDirectory]);

  const filteredStaff = useMemo(() => {
    const keyword = staffSearch.trim().toLowerCase();
    return staffDirectory.filter((item) => {
      const typeMatch =
        staffTypeFilter === "All"
          ? true
          : item.role.toLowerCase() === staffTypeFilter.toLowerCase();
      if (!keyword) return typeMatch;

      const searchBlob = [
        item.name,
        item.code,
        item.department,
        item.workArea,
        item.mobile,
        item.shift,
        item.role,
      ]
        .join(" ")
        .toLowerCase();

      return typeMatch && searchBlob.includes(keyword);
    });
  }, [staffDirectory, staffSearch, staffTypeFilter]);

  const visibleStaffGroups = useMemo(() => {
    if (staffTypeFilter === "All") {
      return [
        { title: "Security", items: staffGroups.Security },
        { title: "Nurse", items: staffGroups.Nurse },
        { title: "Cleaning", items: staffGroups.Cleaning },
      ];
    }

    return [{ title: staffTypeFilter, items: filteredStaff }];
  }, [filteredStaff, staffGroups, staffTypeFilter]);

  const taskSummary = useMemo(() => {
    return visibleTasks.reduce(
      (acc, item) => {
        const status = String(item.status || "").toLowerCase();
        if (status === "completed" || status === "cleaned") acc.completed += 1;
        else if (status === "in progress") acc.inProgress += 1;
        else acc.pending += 1;
        return acc;
      },
      { completed: 0, inProgress: 0, pending: 0 },
    );
  }, [visibleTasks]);

  const activeStaffCount = useMemo(() => {
    const uniqueStaff = new Set(
      visibleTasks
        .map((item) => String(getTaskStaffName(item) || "").trim())
        .filter(Boolean),
    );
    return uniqueStaff.size;
  }, [visibleTasks]);

  const selectedStaff = useMemo(() => {
    if (!assignDraft.staffId) return null;
    return (
      staffDirectory.find((item) => item.id === assignDraft.staffId) || null
    );
  }, [assignDraft.staffId, staffDirectory]);

  const staffCountByType = useMemo(() => {
    return {
      Security: securityStaff.length,
      Cleaning: cleaningStaff.length,
      Nurse: nurses.length,
    };
  }, [securityStaff, cleaningStaff, nurses]);

  const resetAssignDraft = (role = "Security") => {
    const defaults = TASK_DEFAULTS[role] || TASK_DEFAULTS.Security;
    setAssignDraft({
      taskType: role,
      taskTitle: defaults.title,
      department: defaults.department,
      workArea: defaults.workArea,
      staffId: "",
      staffName: "",
      staffMobile: "",
      staffLabel: "",
      status: "Pending",
      notes: "",
      zone: "",
    });
    setStaffSearch("");
    setStaffTypeFilter(role);
  };

  const openAssignModal = (role = "Security") => {
    resetAssignDraft(role);
    setAssignModalVisible(true);
  };

  const selectRole = (role) => {
    const defaults = TASK_DEFAULTS[role] || TASK_DEFAULTS.Security;
    setAssignDraft((prev) => ({
      ...prev,
      taskType: role,
      taskTitle: defaults.title,
      department: defaults.department,
      workArea: defaults.workArea,
      staffId: "",
      staffName: "",
      staffMobile: "",
      staffLabel: "",
    }));
    setStaffTypeFilter(role);
  };

  const selectStaff = (item) => {
    const defaults = TASK_DEFAULTS[item.role] || TASK_DEFAULTS.Security;
    setAssignDraft((prev) => ({
      ...prev,
      taskType: item.role,
      taskTitle: prev.taskTitle || defaults.title,
      department: item.department || defaults.department,
      workArea: item.workArea || defaults.workArea,
      staffId: item.id,
      staffName: item.name,
      staffMobile: item.mobile,
      staffLabel: `${item.code} - ${item.name}`,
    }));
    setStaffTypeFilter(item.role);
  };

  const handleAssign = async () => {
    if (!assignDraft.taskType.trim()) {
      showToast("Please select a task type", "error");
      return;
    }

    if (!assignDraft.staffName.trim()) {
      showToast("Please select staff from the list", "error");
      return;
    }

    if (!assignDraft.taskTitle.trim()) {
      showToast("Task title is required", "error");
      return;
    }

    try {
      await housekeepingApi.assignTask({
        zone: assignDraft.taskTitle.trim(),
        staff: assignDraft.staffName.trim(),
        taskType: assignDraft.taskType.trim(),
        taskTitle: assignDraft.taskTitle.trim(),
        department: assignDraft.department.trim(),
        workArea: assignDraft.workArea.trim(),
        assignedStaffId: assignDraft.staffId.trim(),
        assignedStaffName: assignDraft.staffName.trim(),
        assignedStaffMobile: assignDraft.staffMobile.trim(),
        notes: assignDraft.notes.trim(),
        status: assignDraft.status || "Pending",
      });

      setAssignModalVisible(false);
      showToast(`Task assigned to ${assignDraft.staffName}`);
      loadHousekeepingData();
    } catch (error) {
      showToast(error.message || "Task assign failed", "error");
    }
  };

  const cycleTaskStatus = async (task) => {
    try {
      const nextStatus = getNextStatusLabel(task.status);
      const updatedTask = await housekeepingApi.updateTaskStatus(
        task.id,
        nextStatus,
      );
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? updatedTask : item)),
      );
      showToast(`${getTaskTitle(updatedTask)} -> ${updatedTask.status}`);
    } catch (error) {
      showToast(error.message || "Status update failed", "error");
    }
  };

  const cycleMaintenanceStatus = async (item) => {
    try {
      const updatedItem = await housekeepingApi.cycleMaintenanceStatus(item.id);
      setMaintenanceItems((prev) =>
        prev.map((m) => (m.id === item.id ? updatedItem : m)),
      );
      showToast(`Maintenance updated to ${updatedItem.status}`);
    } catch (error) {
      showToast(error.message || "Maintenance update failed", "error");
    }
  };

  const activeTaskTitle = assignDraft.taskTitle || "No task selected";
  const placeOptions = HOSPITAL_PLACES[assignDraft.taskType] || [];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroKicker}>Security section</Text>
        <Text style={styles.heroTitle}>Assign Task</Text>
        <Text style={styles.heroText}>
          Assign nurse, cleaning, or security work directly from the staff
          records and choose the hospital place where the work should happen.
        </Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.sumCard, { borderColor: Colors.success }]}>
          <Text style={[styles.sumVal, { color: Colors.success }]}>
            {taskSummary.completed}
          </Text>
          <Text style={styles.sumLabel}>Completed</Text>
        </View>
        <View style={[styles.sumCard, { borderColor: Colors.warning }]}>
          <Text style={[styles.sumVal, { color: Colors.warning }]}>
            {taskSummary.inProgress}
          </Text>
          <Text style={styles.sumLabel}>In Progress</Text>
        </View>
        <View style={[styles.sumCard, { borderColor: Colors.danger }]}>
          <Text style={[styles.sumVal, { color: Colors.danger }]}>
            {taskSummary.pending}
          </Text>
          <Text style={styles.sumLabel}>Pending</Text>
        </View>
      </View>

      <Card style={styles.filterCard}>
        <Text style={styles.formTitle}>Daily Filter</Text>
        <Text style={styles.filterHint}>
          Use the date below to review the assignments and maintenance requests
          for one day.
        </Text>
        <TextInput
          style={styles.input}
          value={selectedDate}
          onChangeText={setSelectedDate}
          placeholder="DD-MM-YYYY"
          placeholderTextColor="#90A4AE"
        />

        <View style={styles.dailyStatsRow}>
          <View style={styles.dailyStat}>
            <Text style={styles.dailyStatValue}>{visibleTasks.length}</Text>
            <Text style={styles.dailyStatLabel}>Tasks</Text>
          </View>
          <View style={styles.dailyStat}>
            <Text style={styles.dailyStatValue}>{activeStaffCount}</Text>
            <Text style={styles.dailyStatLabel}>Staff Used</Text>
          </View>
          <View style={styles.dailyStat}>
            <Text style={styles.dailyStatValue}>
              {visibleMaintenance.length}
            </Text>
            <Text style={styles.dailyStatLabel}>Maintenance</Text>
          </View>
        </View>
      </Card>

      <SectionHeader
        title="Available Staff"
        action="+ Assign"
        onAction={() => openAssignModal("Security")}
      />

      <Card style={styles.staffSummaryCard}>
        <View style={styles.staffCountRow}>
          {STAFF_TYPES.filter((type) => type !== "All").map((type) => (
            <View key={type} style={styles.staffCountBox}>
              <Text style={styles.staffCountValue}>
                {staffCountByType[type]}
              </Text>
              <Text style={styles.staffCountLabel}>{type}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.staffHint}>
          Nurses, cleaning staff, and security staff added from the staff module
          appear here.
        </Text>
      </Card>

      <View style={styles.staffFilterRow}>
        {STAFF_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.staffFilterChip,
              staffTypeFilter === type && styles.staffFilterChipActive,
            ]}
            onPress={() => setStaffTypeFilter(type)}
          >
            <Text
              style={[
                styles.staffFilterChipText,
                staffTypeFilter === type && styles.staffFilterChipTextActive,
              ]}
            >
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Card style={styles.staffPreviewCard}>
        {staffDirectory.length === 0 ? (
          <Text style={styles.emptyText}>No staff records found yet</Text>
        ) : (
          visibleStaffGroups.map((group) => (
            <View key={group.title} style={styles.staffGroupBlock}>
              <Text style={styles.staffGroupTitle}>{group.title}</Text>
              {group.items.length === 0 ? (
                <Text style={styles.staffGroupEmpty}>No staff found</Text>
              ) : (
                group.items.slice(0, 4).map((item) => (
                  <View key={item.id} style={styles.staffPreviewItem}>
                    <Text style={styles.staffPreviewName}>{item.name}</Text>
                    <Text style={styles.staffPreviewMeta}>
                      {item.role} | {item.code} | {item.workArea}
                    </Text>
                  </View>
                ))
              )}
            </View>
          ))
        )}
      </Card>

      <SectionHeader
        title="Assigned Work"
        action="+ New Task"
        onAction={() => openAssignModal("Security")}
      />

      <View style={styles.zoneGrid}>
        {visibleTasks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No assigned work found{selectedDate ? " for selected date" : ""}
            </Text>
          </Card>
        ) : (
          visibleTasks.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={styles.zoneCard}
              onPress={() => cycleTaskStatus(task)}
            >
              <StatusBadge status={task.status} />
              <Text style={styles.zoneName} numberOfLines={2}>
                {getTaskTitle(task)}
              </Text>
              <Text style={styles.zoneStaff} numberOfLines={1}>
                {getTaskStaffName(task)}
              </Text>
              <Text style={styles.zoneMeta} numberOfLines={1}>
                {getTaskDepartment(task)} | {getTaskWorkArea(task)}
              </Text>
              <View style={styles.zoneProgressRow}>
                <ProgressBar value={task.progress || 0} max={100} />
                <Text style={styles.zonePct}>{task.progress || 0}%</Text>
              </View>
              <Text style={styles.zoneHint}>Tap to cycle status</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <SectionHeader title="Task Progress" />
      <Card>
        {visibleTasks.length === 0 ? (
          <Text style={styles.emptyText}>No task progress available</Text>
        ) : (
          visibleTasks.map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <Text style={styles.taskName} numberOfLines={1}>
                {getTaskTitle(task)} - {getTaskStaffName(task)}
              </Text>
              <View style={styles.taskBar}>
                <ProgressBar value={task.progress || 0} max={100} />
              </View>
              <Text
                style={[
                  styles.taskPct,
                  {
                    color:
                      (task.progress || 0) === 100
                        ? Colors.success
                        : (task.progress || 0) > 50
                          ? Colors.warning
                          : Colors.danger,
                  },
                ]}
              >
                {task.progress || 0}%
              </Text>
            </View>
          ))
        )}
      </Card>

      <SectionHeader
        title="Maintenance Requests"
        action="+ Log Request"
        onAction={() => showToast("Log Maintenance feature ready")}
      />

      <Card>
        {visibleMaintenance.length === 0 ? (
          <Text style={styles.emptyText}>
            No maintenance requests found
            {selectedDate ? " for selected date" : ""}
          </Text>
        ) : (
          visibleMaintenance.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.maintRow}
              onPress={() => cycleMaintenanceStatus(item)}
            >
              <Text style={styles.maintIcon}>{item.icon || "🔧"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.maintMsg}>{item.msg}</Text>
                <Text style={styles.maintDate}>
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString()
                    : "No date"}
                </Text>
              </View>
              <Text
                style={[
                  styles.maintStatus,
                  {
                    color:
                      item.status === "Fixed"
                        ? Colors.success
                        : item.status === "In Progress"
                          ? Colors.warning
                          : Colors.danger,
                  },
                ]}
              >
                {item.status}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </Card>

      <View style={{ height: 30 }} />

      <Modal
        visible={assignModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAssignModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Assign Task</Text>
              <TouchableOpacity onPress={() => setAssignModalVisible(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.field}>
                <Text style={styles.label}>Task Type</Text>
                <View style={styles.statusRow}>
                  {["Security", "Cleaning", "Nurse"].map((role) => (
                    <TouchableOpacity
                      key={role}
                      style={[
                        styles.statusBtn,
                        assignDraft.taskType === role && styles.statusBtnActive,
                      ]}
                      onPress={() => selectRole(role)}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          assignDraft.taskType === role &&
                            styles.statusTextActive,
                        ]}
                      >
                        {role}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Task Title</Text>
                <TextInput
                  style={styles.input}
                  value={assignDraft.taskTitle}
                  onChangeText={(value) =>
                    setAssignDraft((prev) => ({ ...prev, taskTitle: value }))
                  }
                  placeholder="Enter task title"
                  placeholderTextColor="#90A4AE"
                />
                <View style={styles.quickRow}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {(TASK_TEMPLATES[assignDraft.taskType] || []).map(
                      (title) => (
                        <TouchableOpacity
                          key={title}
                          style={[
                            styles.quickChip,
                            assignDraft.taskTitle === title &&
                              styles.quickChipActive,
                          ]}
                          onPress={() =>
                            setAssignDraft((prev) => ({
                              ...prev,
                              taskTitle: title,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.quickChipText,
                              assignDraft.taskTitle === title &&
                                styles.quickChipTextActive,
                            ]}
                          >
                            {title}
                          </Text>
                        </TouchableOpacity>
                      ),
                    )}
                  </ScrollView>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Department</Text>
                <TextInput
                  style={styles.input}
                  value={assignDraft.department}
                  onChangeText={(value) =>
                    setAssignDraft((prev) => ({ ...prev, department: value }))
                  }
                  placeholder="Department"
                  placeholderTextColor="#90A4AE"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Work Area</Text>
                <TextInput
                  style={styles.input}
                  value={assignDraft.workArea}
                  onChangeText={(value) =>
                    setAssignDraft((prev) => ({ ...prev, workArea: value }))
                  }
                  placeholder="Gate / Ward / Area"
                  placeholderTextColor="#90A4AE"
                />
                <View style={styles.quickRow}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {(HOSPITAL_PLACES[assignDraft.taskType] || []).map(
                      (place) => (
                        <TouchableOpacity
                          key={place}
                          style={[
                            styles.quickChip,
                            assignDraft.workArea === place &&
                              styles.quickChipActive,
                          ]}
                          onPress={() =>
                            setAssignDraft((prev) => ({
                              ...prev,
                              workArea: place,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.quickChipText,
                              assignDraft.workArea === place &&
                                styles.quickChipTextActive,
                            ]}
                          >
                            {place}
                          </Text>
                        </TouchableOpacity>
                      ),
                    )}
                  </ScrollView>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Search Staff by Name / ID / Mobile
                </Text>
                <TextInput
                  style={styles.input}
                  value={staffSearch}
                  onChangeText={setStaffSearch}
                  placeholder="Search nurse, cleaner, or security staff"
                  placeholderTextColor="#90A4AE"
                />
              </View>

              <View style={styles.selectedStaffBox}>
                <Text style={styles.selectedStaffLabel}>Selected Staff</Text>
                <Text style={styles.selectedStaffValue}>
                  {assignDraft.staffLabel || "No staff selected"}
                </Text>
                <Text style={styles.selectedStaffMeta}>
                  {selectedStaff
                    ? `${selectedStaff.role} | ${selectedStaff.department} | ${selectedStaff.workArea}`
                    : "Tap a staff member below to assign the work"}
                </Text>
                <Text style={styles.selectedStaffMeta}>
                  Place: {assignDraft.workArea || "Choose a hospital place"}
                </Text>
              </View>

              <View style={styles.staffList}>
                {filteredStaff.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No staff matches your search
                  </Text>
                ) : staffTypeFilter === "All" ? (
                  visibleStaffGroups.map((group) => (
                    <View key={group.title} style={styles.staffGroupSection}>
                      <Text style={styles.staffGroupTitle}>{group.title}</Text>
                      {group.items.length === 0 ? (
                        <Text style={styles.staffGroupEmpty}>
                          No staff found
                        </Text>
                      ) : (
                        group.items.map((item) => {
                          const active = assignDraft.staffId === item.id;

                          return (
                            <TouchableOpacity
                              key={item.id}
                              style={[
                                styles.staffItem,
                                active && styles.staffItemActive,
                              ]}
                              onPress={() => selectStaff(item)}
                            >
                              <View style={{ flex: 1 }}>
                                <Text style={styles.staffName}>{item.name}</Text>
                                <Text style={styles.staffMeta}>
                                  {item.role} | {item.code}
                                </Text>
                                <Text style={styles.staffMeta}>
                                  Department: {item.department} | Area:{" "}
                                  {item.workArea}
                                </Text>
                                <Text style={styles.staffMeta}>
                                  Mobile: {item.mobile || "N/A"} | Shift:{" "}
                                  {item.shift || "N/A"}
                                </Text>
                              </View>
                              <Text
                                style={[
                                  styles.pickText,
                                  active && styles.pickTextActive,
                                ]}
                              >
                                {active ? "Selected" : "Pick"}
                              </Text>
                            </TouchableOpacity>
                          );
                        })
                      )}
                    </View>
                  ))
                ) : (
                  filteredStaff.map((item) => {
                    const active = assignDraft.staffId === item.id;

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.staffItem,
                          active && styles.staffItemActive,
                        ]}
                        onPress={() => selectStaff(item)}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={styles.staffName}>{item.name}</Text>
                          <Text style={styles.staffMeta}>
                            {item.role} | {item.code}
                          </Text>
                          <Text style={styles.staffMeta}>
                            Department: {item.department} | Area:{" "}
                            {item.workArea}
                          </Text>
                          <Text style={styles.staffMeta}>
                            Mobile: {item.mobile || "N/A"} | Shift:{" "}
                            {item.shift || "N/A"}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.pickText,
                            active && styles.pickTextActive,
                          ]}
                        >
                          {active ? "Selected" : "Pick"}
                        </Text>
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Status</Text>
                <View style={styles.statusRow}>
                  {TASK_STATUSES.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusBtn,
                        assignDraft.status === status && styles.statusBtnActive,
                      ]}
                      onPress={() =>
                        setAssignDraft((prev) => ({ ...prev, status }))
                      }
                    >
                      <Text
                        style={[
                          styles.statusText,
                          assignDraft.status === status &&
                            styles.statusTextActive,
                        ]}
                      >
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={assignDraft.notes}
                  onChangeText={(value) =>
                    setAssignDraft((prev) => ({ ...prev, notes: value }))
                  }
                  placeholder="Optional notes for this task"
                  placeholderTextColor="#90A4AE"
                  multiline
                />
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleAssign}>
                <Text style={styles.submitText}>Assign Work</Text>
              </TouchableOpacity>

              <View style={{ height: 24 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    ...Shadows.card,
  },
  heroKicker: {
    fontSize: 12,
    fontWeight: "800",
    color: "#C7D6FF",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 4,
  },
  heroText: {
    fontSize: 13,
    color: "#DCE4FF",
    marginTop: 6,
    lineHeight: 18,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sumCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 2,
    ...Shadows.card,
  },
  sumVal: {
    fontSize: 28,
    fontWeight: "800",
  },
  sumLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginTop: 2,
  },
  filterCard: {
    marginBottom: 12,
    padding: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  filterHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 10,
    lineHeight: 18,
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
  textArea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  dailyStatsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  dailyStat: {
    flex: 1,
    backgroundColor: "#F8FAFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 12,
    alignItems: "center",
  },
  dailyStatValue: {
    fontSize: 18,
    fontWeight: "900",
    color: Colors.textPrimary,
  },
  dailyStatLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "700",
    marginTop: 2,
  },
  staffSummaryCard: {
    marginBottom: 12,
    padding: 14,
  },
  staffCountRow: {
    flexDirection: "row",
    gap: 8,
  },
  staffCountBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#FAFBFF",
  },
  staffCountValue: {
    fontSize: 20,
    fontWeight: "900",
    color: Colors.textPrimary,
  },
  staffCountLabel: {
    marginTop: 2,
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "700",
  },
  staffHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 10,
    lineHeight: 18,
  },
  staffFilterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  staffFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#F0F4FF",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  staffFilterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  staffFilterChipText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "700",
  },
  staffFilterChipTextActive: {
    color: "#fff",
  },
  staffPreviewCard: {
    marginBottom: 12,
  },
  staffGroupBlock: {
    marginBottom: 10,
  },
  staffGroupSection: {
    marginBottom: 14,
  },
  staffGroupTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  staffGroupEmpty: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginBottom: 8,
  },
  staffPreviewItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  staffPreviewName: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  staffPreviewMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  zoneGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  zoneCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    width: "48%",
    marginBottom: 10,
    ...Shadows.card,
  },
  zoneName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: 6,
    marginBottom: 2,
  },
  zoneStaff: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  zoneMeta: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  zoneProgressRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  zonePct: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  zoneHint: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  emptyCard: {
    width: "100%",
  },
  emptyText: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontWeight: "700",
    paddingVertical: 10,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  taskName: {
    width: 160,
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  taskBar: {
    flex: 1,
    marginHorizontal: 8,
  },
  taskPct: {
    width: 36,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
  },
  maintRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  maintIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  maintMsg: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
  maintDate: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  maintStatus: {
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: "92%",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  closeText: {
    fontSize: 18,
    color: Colors.textSecondary,
    fontWeight: "700",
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
  quickRow: {
    marginTop: 10,
  },
  quickChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F4FF",
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  quickChipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  quickChipTextActive: {
    color: "#fff",
  },
  selectedStaffBox: {
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  selectedStaffLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  selectedStaffValue: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  selectedStaffMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  staffList: {
    marginBottom: 12,
  },
  staffItem: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#F8FAFF",
  },
  staffItemActive: {
    borderColor: Colors.primary,
    backgroundColor: "#E8F1FF",
  },
  staffName: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  staffMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  pickText: {
    fontSize: 12,
    fontWeight: "800",
    color: Colors.primary,
    marginLeft: 12,
  },
  pickTextActive: {
    color: Colors.success,
  },
  statusRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  statusBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: Colors.white,
  },
  statusBtnActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  statusText: {
    color: Colors.textSecondary,
    fontWeight: "800",
  },
  statusTextActive: {
    color: "#fff",
  },
  submitBtn: {
    borderRadius: 14,
    padding: 15,
    alignItems: "center",
    marginTop: 8,
    backgroundColor: Colors.teal,
  },
  submitText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
});
