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
import { showToast } from "../../components/shared";
import { nurseApi } from "../../services/api";

const MOBILE_MAX_LENGTH = 10;
const normalizeMobile = (value) => value.replace(/\D/g, "").slice(0, MOBILE_MAX_LENGTH);
const isValidMobile = (value) => /^\d{10}$/.test(value);

const FIELDS = [
  { key: "name", label: "Nurse Name *" },
  {
    key: "department",
    label: "Department *",
    placeholder: "ICU / Cardiology / General",
  },
  { key: "qualification", label: "Qualification *" },
  {
    key: "experience",
    label: "Experience (Years) *",
    keyboardType: "numeric",
    maxLength: 5,
  },
  { key: "mobile", label: "Mobile Number *", keyboardType: "phone-pad" },
  { key: "email", label: "Email", keyboardType: "email-address" },
  { key: "shift", label: "Shift *", placeholder: "Morning / Evening / Night" },
  { key: "wardName", label: "Ward Name *", placeholder: "General Ward / ICU" },
  { key: "startTime", label: "Start Time *", placeholder: "08:00 AM" },
  { key: "endTime", label: "End Time *", placeholder: "04:00 PM" },
];

export default function AddNurseScreen({ navigation, route }) {
  const nurse = route?.params?.nurse || route?.params?.staff || route?.params?.initialData || null;
  const nurseId = nurse?.id || route?.params?.id || null;
  const isEditMode = Boolean(nurseId || route?.params?.mode === "edit");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    department: "",
    qualification: "",
    experience: "",
    mobile: "",
    email: "",
    shift: "",
    wardName: "",
    startTime: "",
    endTime: "",
    profileImageUrl: "",
    status: "Active",
  });

  useEffect(() => {
    if (!nurse) return;

    setForm({
      name: nurse.name || "",
      department: nurse.department || "",
      qualification: nurse.qualification || "",
      experience: nurse.experience || "",
      mobile: nurse.mobile || "",
      email: nurse.email || "",
      shift: nurse.shift || "",
      wardName: nurse.wardName || "",
      startTime: nurse.startTime || "",
      endTime: nurse.endTime || "",
      profileImageUrl: nurse.profileImageUrl || "",
      status: nurse.status || "Active",
    });
  }, [nurse]);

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

  const validate = () =>
    form.name &&
    form.department &&
    form.qualification &&
    form.experience &&
    form.mobile &&
    form.shift &&
    form.wardName &&
    form.startTime &&
    form.endTime;

  const save = async () => {
    if (!validate()) {
      showToast("Please fill all required fields", "error");
      return;
    }

    if (!isValidMobile(form.mobile)) {
      showToast("Mobile number must be exactly 10 digits", "error");
      return;
    }

    try {
      setSaving(true);
      if (isEditMode) {
        await nurseApi.update(nurseId, form);
      } else {
        await nurseApi.create(form);
      }

      showToast(isEditMode ? "Nurse updated successfully" : "Nurse added successfully");
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate("Staff", { refreshToken: Date.now() });
      }
    } catch (error) {
      showToast(error.message || "Nurse save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate("Staff")}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{isEditMode ? "Edit Nurse" : "Add Nurse"}</Text>
          <Text style={styles.subtitle}>
            {isEditMode ? "Update nurse profile and duty schedule" : "Create nurse profile and duty schedule"}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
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

        <TouchableOpacity
          style={[styles.button, saving && styles.disabledButton]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : isEditMode ? "Update Nurse" : "Save Nurse"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  content: {
    paddingBottom: 24,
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
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    ...Shadows.card,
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
