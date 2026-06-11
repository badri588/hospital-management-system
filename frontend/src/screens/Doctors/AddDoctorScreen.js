import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Colors, Shadows } from "../../theme";
import { Card, showToast } from "../../components/shared";
import { doctorApi } from "../../services/api";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MOBILE_MAX_LENGTH = 10;

const normalizeMobile = (value) => value.replace(/\D/g, "").slice(0, MOBILE_MAX_LENGTH);
const isValidMobile = (value) => /^\d{10}$/.test(value);

const FIELDS = [
  { key: "name", label: "Doctor Name *" },
  { key: "department", label: "Department *" },
  { key: "specialization", label: "Specialization *" },
  { key: "qualification", label: "Qualification *" },
  {
    key: "experience",
    label: "Experience (Years) *",
    keyboardType: "numeric",
    maxLength: 5,
  },
  { key: "mobile", label: "Mobile Number *", keyboardType: "phone-pad" },
  { key: "email", label: "Email", keyboardType: "email-address" },
  {
    key: "consultationFee",
    label: "Consultation Fee *",
    keyboardType: "numeric",
    maxLength: 5,
  },
  { key: "startTime", label: "Start Time *", placeholder: "10:00 AM" },
  { key: "endTime", label: "End Time *", placeholder: "04:00 PM" },
  { key: "roomNo", label: "Room Number *", maxLength: 5 },
];

export default function AddDoctorScreen({ navigation, route }) {
  const doctorId = route?.params?.doctor?.id || route?.params?.id || null;
  const isEditMode = Boolean(doctorId || route?.params?.mode === "edit");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    department: "",
    specialization: "",
    qualification: "",
    experience: "",
    mobile: "",
    email: "",
    consultationFee: "",
    startTime: "",
    endTime: "",
    roomNo: "",
    profileImageUrl: "",
    status: "Active",
  });
  const [selectedDays, setSelectedDays] = useState([]);

  useEffect(() => {
    const doctor = route?.params?.doctor || route?.params?.initialData;
    if (!doctor) return;

    setForm((prev) => ({
      ...prev,
      name: doctor.name || "",
      department: doctor.department || "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      experience: doctor.experience || "",
      mobile: doctor.mobile || "",
      email: doctor.email || "",
      consultationFee: doctor.consultationFee || "",
      startTime: doctor.startTime || "",
      endTime: doctor.endTime || "",
      roomNo: doctor.roomNo || "",
      profileImageUrl: doctor.profileImageUrl || "",
      status: doctor.status || "Active",
    }));

    setSelectedDays(
      String(doctor.availableDays || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    );
  }, [route?.params?.doctor, route?.params?.initialData]);

  const set = (key, value) => {
    const nextValue = key === "mobile" ? normalizeMobile(value) : value;
    setForm((prev) => ({ ...prev, [key]: nextValue }));
  };

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== "granted") {
      showToast("Gallery permission is required to upload a photo", "error");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      set("profileImageUrl", result.assets[0].uri);
    }
  };

  const validate = () => {
    if (
      !form.name ||
      !form.department ||
      !form.specialization ||
      !form.qualification ||
      !form.experience ||
      !form.mobile ||
      !form.consultationFee ||
      selectedDays.length === 0 ||
      !form.startTime ||
      !form.endTime ||
      !form.roomNo
    ) {
      showToast("Please fill the required fields", "error");
      return false;
    }

    if (!isValidMobile(form.mobile)) {
      showToast("Mobile number must be exactly 10 digits", "error");
      return false;
    }

    return true;
  };

  const save = async () => {
    if (!validate()) return;

    try {
      setSaving(true);

      const payload = {
        ...form,
        availableDays: selectedDays.join(", "),
      };

      if (isEditMode) {
        await doctorApi.update(doctorId, payload);
      } else {
        await doctorApi.create(payload);
      }

      showToast(isEditMode ? "Doctor updated successfully" : "Doctor added successfully");
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate("Doctors", { refreshToken: Date.now() });
      }
    } catch (error) {
      showToast(error.message || "Doctor save failed", "error");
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
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{isEditMode ? "Edit Doctor" : "Add Doctor"}</Text>
          <Text style={styles.subtitle}>
            {isEditMode ? "Update doctor profile and schedule" : "Create doctor profile and schedule"}
          </Text>
        </View>
      </View>

      <Card style={styles.card}>
        <View style={styles.photoSection}>
          <Text style={styles.label}>Profile Photo</Text>
          <View style={styles.photoRow}>
            <TouchableOpacity style={styles.uploadBtn} onPress={pickPhoto}>
              <Text style={styles.uploadBtnText}>Upload Image</Text>
            </TouchableOpacity>
            {form.profileImageUrl ? (
              <Image
                source={{ uri: form.profileImageUrl }}
                style={styles.avatarPreview}
              />
            ) : null}
          </View>
        </View>

        {FIELDS.map((field) => (
          <View key={field.key} style={styles.field}>
            <Text style={styles.label}>{field.label}</Text>

            <TextInput
              style={styles.input}
              placeholder={field.placeholder || field.label}
              placeholderTextColor="#90A4AE"
              value={form[field.key]}
              onChangeText={(value) =>
                set(
                  field.key,
                  field.keyboardType === "numeric"
                    ? String(value || "").replace(/\D/g, "").slice(0, field.maxLength || 5)
                    : value,
                )
              }
              keyboardType={field.keyboardType || "default"}
              maxLength={
                field.key === "mobile"
                  ? MOBILE_MAX_LENGTH
                  : field.maxLength
              }
            />
          </View>
        ))}

        <View style={styles.field}>
          <Text style={styles.label}>Available Days *</Text>
          <Text style={styles.helper}>
            Select the days when the doctor is available. Unselected days are
            treated as off days.
          </Text>
          <View style={styles.daysWrap}>
            {WEEKDAYS.map((day) => {
              const active = selectedDays.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayChip, active && styles.dayChipActive]}
                  onPress={() =>
                    setSelectedDays((prev) =>
                      prev.includes(day)
                        ? prev.filter((item) => item !== day)
                        : [...prev, day],
                    )
                  }
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      active && styles.dayChipTextActive,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.selectedDaysText}>
            Selected:{" "}
            {selectedDays.length > 0 ? selectedDays.join(", ") : "None"}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, saving && styles.disabledButton]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : isEditMode ? "Update Doctor" : "Save Doctor"}
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    marginRight: 12,
    ...Shadows.card,
  },
  backText: {
    fontSize: 24,
    color: Colors.textPrimary,
    marginTop: -2,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  card: {
    padding: 16,
  },
  photoSection: {
    marginBottom: 18,
  },
  photoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  uploadBtn: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  uploadBtnText: {
    color: "#fff",
    fontWeight: "800",
  },
  avatarPreview: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#EEF3FF",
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
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
  },
  helper: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "600",
    marginBottom: 8,
    lineHeight: 16,
  },
  daysWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#EEF3FF",
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
    marginBottom: 8,
  },
  dayChipActive: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primaryDark,
  },
  dayChipText: {
    color: Colors.textSecondary,
    fontWeight: "700",
    fontSize: 12,
  },
  dayChipTextActive: {
    color: "#fff",
  },
  selectedDaysText: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  button: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
});
