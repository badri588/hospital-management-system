package com.medicore.hms.controller;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.FinanceMpinRequest;
import com.medicore.hms.dto.HospitalSettingsRequest;
import com.medicore.hms.dto.VerifyFinanceMpinRequest;
import com.medicore.hms.entity.CleaningStaff;
import com.medicore.hms.entity.FinanceBill;
import com.medicore.hms.entity.Doctor;
import com.medicore.hms.entity.HospitalAccount;
import com.medicore.hms.entity.HospitalSettings;
import com.medicore.hms.entity.Nurse;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.entity.SecurityStaff;
import com.medicore.hms.repository.FinanceBillRepository;
import com.medicore.hms.repository.HospitalSettingsRepository;
import com.medicore.hms.repository.CleaningStaffRepository;
import com.medicore.hms.repository.DoctorRepository;
import com.medicore.hms.repository.HospitalAccountRepository;
import com.medicore.hms.repository.NurseRepository;
import com.medicore.hms.repository.PatientRepository;
import com.medicore.hms.repository.SecurityStaffRepository;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final HospitalSettingsRepository repository;
    private final FinanceBillRepository financeBillRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final NurseRepository nurseRepository;
    private final SecurityStaffRepository securityStaffRepository;
    private final CleaningStaffRepository cleaningStaffRepository;
    private final HospitalAccountRepository accountRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    private static final Pattern PHONE_PATTERN = Pattern.compile("^[6-9]\\d{9}$");
    private static final Pattern PINCODE_PATTERN = Pattern.compile("^\\d{6}$");
    private static final Pattern MPIN_PATTERN = Pattern.compile("^\\d{4}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^\\S+@\\S+\\.\\S+$");
    private static final Pattern GST_PATTERN = Pattern.compile("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$");
    private static final String LEGACY_WORKSPACE_PHONE = "8247892674";

    public SettingsController(
            HospitalSettingsRepository repository,
            FinanceBillRepository financeBillRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            NurseRepository nurseRepository,
            SecurityStaffRepository securityStaffRepository,
            CleaningStaffRepository cleaningStaffRepository,
            HospitalAccountRepository accountRepository) {
        this.repository = repository;
        this.financeBillRepository = financeBillRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.nurseRepository = nurseRepository;
        this.securityStaffRepository = securityStaffRepository;
        this.cleaningStaffRepository = cleaningStaffRepository;
        this.accountRepository = accountRepository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getSettings(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        HospitalSettings settings = getOrCreateSettings(accountKey);
        return ResponseEntity.ok(toResponse(settings));
    }

    @PutMapping
    public ResponseEntity<?> updateSettings(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody HospitalSettingsRequest request) {
        String error = validateSettings(request);

        if (error != null) {
            return badRequest(error);
        }

        HospitalSettings settings = getOrCreateSettings(accountKey);

        settings.hospitalName = clean(request.hospitalName);
        settings.registrationNumber = clean(request.registrationNumber);
        settings.licenseNumber = clean(request.licenseNumber);
        settings.gstNumber = clean(request.gstNumber);
        settings.phone = clean(request.phone);
        settings.email = clean(request.email);
        settings.emergencyPhone = clean(request.emergencyPhone);
        settings.address = clean(request.address);
        settings.city = clean(request.city);
        settings.state = clean(request.state);
        settings.pincode = clean(request.pincode);
        settings.website = clean(request.website);
        settings.adminName = clean(request.adminName);
        settings.adminDesignation = clean(request.adminDesignation);

        settings.notifications = request.notifications == null || request.notifications;
        settings.smsAlerts = request.smsAlerts == null || request.smsAlerts;
        settings.darkMode = request.darkMode != null && request.darkMode;
        settings.accountKey = cleanAccountKey(accountKey);

        HospitalSettings saved = repository.save(settings);

        return ResponseEntity.ok(toResponse(saved));
    }

    @PostMapping("/finance-mpin")
    public ResponseEntity<?> createFinanceMpin(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody FinanceMpinRequest request) {
        if (request == null) {
            return badRequest("MPIN data is required.");
        }

        if (isBlank(request.mpin)) {
            return badRequest("MPIN is required.");
        }

        if (!MPIN_PATTERN.matcher(request.mpin.trim()).matches()) {
            return badRequest("MPIN must be exactly 4 digits.");
        }

        if (isBlank(request.confirmMpin)) {
            return badRequest("Confirm MPIN is required.");
        }

        if (!request.mpin.trim().equals(request.confirmMpin.trim())) {
            return badRequest("MPIN and Confirm MPIN do not match.");
        }

        HospitalSettings settings = getOrCreateSettings(accountKey);

        settings.financeMpinHash = passwordEncoder.encode(request.mpin.trim());
        settings.financeMpinEnabled = true;
        settings.accountKey = cleanAccountKey(accountKey);

        repository.save(settings);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Finance MPIN saved successfully.");
        response.put("financeMpinEnabled", true);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/finance-mpin/verify")
    public ResponseEntity<?> verifyFinanceMpin(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody VerifyFinanceMpinRequest request) {
        if (request == null || isBlank(request.mpin)) {
            return badRequest("MPIN is required.");
        }

        if (!MPIN_PATTERN.matcher(request.mpin.trim()).matches()) {
            return badRequest("MPIN must be exactly 4 digits.");
        }

        HospitalSettings settings = getOrCreateSettings(accountKey);

        if (settings.financeMpinHash == null || settings.financeMpinHash.trim().isEmpty()) {
            return badRequest("Finance MPIN is not created.");
        }

        boolean valid = passwordEncoder.matches(request.mpin.trim(), settings.financeMpinHash);

        if (!valid) {
            return badRequest("Invalid Finance MPIN.");
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Finance MPIN verified successfully.");
        response.put("verified", true);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/backup")
    public ResponseEntity<Map<String, Object>> backupData(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        HospitalSettings settings = getOrCreateSettings(accountKey);
        List<FinanceBill> bills = financeBillRepository.findAll().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();
        List<Patient> patients = patientRepository.findAll().stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .toList();
        List<Doctor> doctors = doctorRepository.findAll().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();
        List<Nurse> nurses = nurseRepository.findAll().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();
        List<SecurityStaff> securityStaff = securityStaffRepository.findAll().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();
        List<CleaningStaff> cleaningStaff = cleaningStaffRepository.findAll().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Backup snapshot prepared successfully.");
        response.put("generatedAt", LocalDateTime.now().toString());
        response.put("settings", toResponse(settings));
        response.put("patients", patients.stream().map(this::toPatientBackup).collect(Collectors.toList()));
        response.put("doctors", doctors.stream().map(this::toDoctorBackup).collect(Collectors.toList()));
        response.put("nurses", nurses.stream().map(this::toNurseBackup).collect(Collectors.toList()));
        response.put("securityStaff", securityStaff.stream().map(this::toSecurityBackup).collect(Collectors.toList()));
        response.put("cleaningStaff", cleaningStaff.stream().map(this::toCleaningBackup).collect(Collectors.toList()));
        response.put("summary", buildBackupSummary(patients, doctors, nurses, securityStaff, cleaningStaff, bills));
        response.put("billCount", bills.size());
        response.put("pendingBillsCount", bills.stream()
                .filter(bill -> bill != null && "Pending".equalsIgnoreCase(bill.status))
                .count());
        response.put("paidBillsCount", bills.stream()
                .filter(bill -> bill != null && "Paid".equalsIgnoreCase(bill.status))
                .count());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/privacy-security")
    public ResponseEntity<Map<String, Object>> privacySecurity() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("title", "Privacy & Security");
        response.put("message", "MediCore HMS keeps patient, staff, and finance records within your hospital workspace and protects finance access with MPIN.");
        response.put("items", List.of(
                "Patient and staff records are stored with role-based access controls.",
                "Finance actions remain locked behind MPIN after it is enabled.",
                "Use strong passwords, keep Twilio verification secure, and review backups regularly.",
                "Change hospital profile details only from the Settings screen."
        ));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/about")
    public ResponseEntity<Map<String, Object>> aboutApp() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("appName", "MediCore HMS");
        response.put("version", "1.0.0");
        response.put("tagline", "Complete Smart Hospital Management");
        response.put("support", "MediCore HMS helps hospitals manage patients, doctors, nurses, security, cleaning, finance, labs, wards, and pharmacy from one place.");
        return ResponseEntity.ok(response);
    }

    private HospitalSettings getOrCreateSettings(String accountKey) {
        String normalizedAccountKey = cleanAccountKey(accountKey);

        Optional<HospitalSettings> existingSettings = repository.findAll().stream()
                .filter(settings -> matchesAccount(settings.accountKey, normalizedAccountKey))
                .findFirst();

        if (existingSettings.isPresent()) {
            return existingSettings.get();
        }

        HospitalAccount account = findAccount(normalizedAccountKey);

        Optional<HospitalSettings> legacyMatch = repository.findAll().stream()
                .filter(settings -> matchesLegacySettings(settings, account))
                .findFirst();

        if (legacyMatch.isPresent()) {
            HospitalSettings settings = legacyMatch.get();
            settings.accountKey = normalizedAccountKey;
            if (settings.financeMpinHash != null && !settings.financeMpinHash.trim().isEmpty()) {
                settings.financeMpinEnabled = true;
            }
            return repository.save(settings);
        }

        HospitalSettings settings = new HospitalSettings();
        settings.accountKey = normalizedAccountKey;
        settings.hospitalName = !isBlank(account != null ? account.hospitalName : null)
                ? account.hospitalName.trim()
                : "MediCore Hospital";
        settings.phone = !isBlank(account != null ? account.phone : null)
                ? account.phone.trim()
                : "9876543210";
        settings.email = !isBlank(account != null ? account.email : null)
                ? account.email.trim()
                : "admin@hospital.com";
        settings.address = "Hyderabad, Telangana";
        settings.notifications = true;
        settings.smsAlerts = true;
        settings.darkMode = false;
        settings.financeMpinEnabled = false;

        return repository.save(settings);
    }

    private boolean matchesLegacySettings(HospitalSettings settings, HospitalAccount account) {
        if (settings == null) {
            return false;
        }

        if (!isBlank(settings.accountKey)) {
            return false;
        }

        if (account == null) {
            return LEGACY_WORKSPACE_PHONE.equals(clean(settings.phone));
        }

        String accountPhone = clean(account.phone);
        String accountEmail = clean(account.email).toLowerCase();
        String settingsPhone = clean(settings.phone);
        String settingsEmail = clean(settings.email).toLowerCase();

        return (!accountPhone.isEmpty() && accountPhone.equalsIgnoreCase(settingsPhone))
                || (!accountEmail.isEmpty() && accountEmail.equalsIgnoreCase(settingsEmail))
                || (LEGACY_WORKSPACE_PHONE.equals(clean(account.phone)) && isBlank(settings.accountKey));
    }

    private String validateSettings(HospitalSettingsRequest request) {
        if (request == null) {
            return "Settings data is required.";
        }

        if (isBlank(request.hospitalName)) {
            return "Hospital name is required.";
        }

        if (isBlank(request.phone)) {
            return "Phone number is required.";
        }

        if (!PHONE_PATTERN.matcher(request.phone.trim()).matches()) {
            return "Phone number must be valid 10 digit Indian mobile number.";
        }

        if (!isBlank(request.emergencyPhone)
                && !PHONE_PATTERN.matcher(request.emergencyPhone.trim()).matches()) {
            return "Emergency phone number must be valid 10 digit Indian mobile number.";
        }

        if (!isBlank(request.email)
                && !EMAIL_PATTERN.matcher(request.email.trim()).matches()) {
            return "Invalid email address.";
        }

        if (!isBlank(request.pincode)
                && !PINCODE_PATTERN.matcher(request.pincode.trim()).matches()) {
            return "Pincode must be 6 digits.";
        }

        if (!isBlank(request.gstNumber)
                && !GST_PATTERN.matcher(request.gstNumber.trim().toUpperCase()).matches()) {
            return "Invalid GST number.";
        }

        return null;
    }

    private Map<String, Object> toResponse(HospitalSettings settings) {
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", settings.id);
        response.put("accountKey", settings.accountKey);
        response.put("hospitalName", settings.hospitalName);
        response.put("registrationNumber", settings.registrationNumber);
        response.put("licenseNumber", settings.licenseNumber);
        response.put("gstNumber", settings.gstNumber);
        response.put("phone", settings.phone);
        response.put("email", settings.email);
        response.put("emergencyPhone", settings.emergencyPhone);
        response.put("address", settings.address);
        response.put("city", settings.city);
        response.put("state", settings.state);
        response.put("pincode", settings.pincode);
        response.put("website", settings.website);
        response.put("adminName", settings.adminName);
        response.put("adminDesignation", settings.adminDesignation);

        response.put("notifications", settings.notifications);
        response.put("smsAlerts", settings.smsAlerts);
        response.put("darkMode", settings.darkMode);
        response.put("financeMpinEnabled", settings.financeMpinEnabled);

        return response;
    }

    private Map<String, Object> buildBackupSummary(
            List<Patient> patients,
            List<Doctor> doctors,
            List<Nurse> nurses,
            List<SecurityStaff> securityStaff,
            List<CleaningStaff> cleaningStaff,
            List<FinanceBill> bills) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("patients", patients.size());
        summary.put("doctors", doctors.size());
        summary.put("nurses", nurses.size());
        summary.put("securityStaff", securityStaff.size());
        summary.put("cleaningStaff", cleaningStaff.size());
        summary.put("bills", bills.size());
        return summary;
    }

    private Map<String, Object> toPatientBackup(Patient patient) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", patient.getId());
        item.put("patientCode", patient.getPatientCode());
        item.put("firstName", patient.getFirstName());
        item.put("lastName", patient.getLastName());
        item.put("gender", patient.getGender());
        item.put("dob", patient.getDob());
        item.put("age", patient.getAge());
        item.put("bloodGroup", patient.getBloodGroup());
        item.put("mobile", patient.getMobile());
        item.put("email", patient.getEmail());
        item.put("address", patient.getAddress());
        item.put("emergencyName", patient.getEmergencyName());
        item.put("emergencyPhone", patient.getEmergencyPhone());
        item.put("insuranceProvider", patient.getInsuranceProvider());
        item.put("policyNumber", patient.getPolicyNumber());
        item.put("allergies", patient.getAllergies());
        item.put("diseases", patient.getDiseases());
        item.put("medications", patient.getMedications());
        item.put("department", patient.getDepartment());
        item.put("status", patient.getStatus());
        return item;
    }

    private Map<String, Object> toDoctorBackup(Doctor doctor) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", doctor.id);
        item.put("name", doctor.name);
        item.put("department", doctor.department);
        item.put("specialization", doctor.specialization);
        item.put("qualification", doctor.qualification);
        item.put("experience", doctor.experience);
        item.put("mobile", doctor.mobile);
        item.put("email", doctor.email);
        item.put("consultationFee", doctor.consultationFee);
        item.put("availableDays", doctor.availableDays);
        item.put("startTime", doctor.startTime);
        item.put("endTime", doctor.endTime);
        item.put("roomNo", doctor.roomNo);
        item.put("profileImageUrl", doctor.profileImageUrl);
        item.put("status", doctor.status);
        return item;
    }

    private Map<String, Object> toNurseBackup(Nurse nurse) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", nurse.id);
        item.put("name", nurse.name);
        item.put("department", nurse.department);
        item.put("qualification", nurse.qualification);
        item.put("experience", nurse.experience);
        item.put("mobile", nurse.mobile);
        item.put("email", nurse.email);
        item.put("shift", nurse.shift);
        item.put("wardName", nurse.wardName);
        item.put("startTime", nurse.startTime);
        item.put("endTime", nurse.endTime);
        item.put("profileImageUrl", nurse.profileImageUrl);
        item.put("status", nurse.status);
        return item;
    }

    private Map<String, Object> toSecurityBackup(SecurityStaff staff) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", staff.id);
        item.put("name", staff.name);
        item.put("employeeId", staff.employeeId);
        item.put("mobile", staff.mobile);
        item.put("email", staff.email);
        item.put("shift", staff.shift);
        item.put("assignedGate", staff.assignedGate);
        item.put("startTime", staff.startTime);
        item.put("endTime", staff.endTime);
        item.put("address", staff.address);
        item.put("status", staff.status);
        return item;
    }

    private Map<String, Object> toCleaningBackup(CleaningStaff staff) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", staff.id);
        item.put("name", staff.name);
        item.put("employeeId", staff.employeeId);
        item.put("mobile", staff.mobile);
        item.put("email", staff.email);
        item.put("shift", staff.shift);
        item.put("assignedArea", staff.assignedArea);
        item.put("supervisorName", staff.supervisorName);
        item.put("startTime", staff.startTime);
        item.put("endTime", staff.endTime);
        item.put("address", staff.address);
        item.put("status", staff.status);
        return item;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }

    private String cleanAccountKey(String accountKey) {
        return accountKey == null ? "" : accountKey.trim();
    }

    private boolean matchesAccount(String recordAccountKey, String requestAccountKey) {
        String stored = cleanAccountKey(recordAccountKey);
        String requested = cleanAccountKey(requestAccountKey);
        if (requested.isEmpty()) {
            return stored.isEmpty();
        }
        return requested.equalsIgnoreCase(stored);
    }

    private HospitalAccount findAccount(String accountKey) {
        if (isBlank(accountKey)) {
            return null;
        }

        return accountRepository.findByPhone(accountKey)
                .or(() -> accountRepository.findByEmailIgnoreCase(accountKey.toLowerCase()))
                .orElse(null);
    }
}
