package com.medicore.hms.controller;

 
import java.time.LocalDateTime;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.HospitalAccount;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.entity.Doctor;
import com.medicore.hms.entity.Nurse;
import com.medicore.hms.entity.SecurityStaff;
import com.medicore.hms.entity.CleaningStaff;
import com.medicore.hms.entity.Appointment;
import com.medicore.hms.entity.Admission;
import com.medicore.hms.entity.Drug;
import com.medicore.hms.entity.FinanceBill;
import com.medicore.hms.entity.HospitalSettings;
import com.medicore.hms.entity.OtpVerification;
import com.medicore.hms.entity.OperationTheaterCase;
import com.medicore.hms.entity.PharmacyDelivery;
import com.medicore.hms.repository.AppointmentRepository;
import com.medicore.hms.repository.AdmissionRepository;
import com.medicore.hms.repository.CleaningStaffRepository;
import com.medicore.hms.repository.DoctorRepository;
import com.medicore.hms.repository.DrugRepository;
import com.medicore.hms.repository.FinanceBillRepository;
import com.medicore.hms.repository.HospitalAccountRepository;
import com.medicore.hms.repository.HospitalSettingsRepository;
import com.medicore.hms.repository.OtpVerificationRepository;
import com.medicore.hms.repository.PatientRepository;
import com.medicore.hms.repository.OperationTheaterRepository;
import com.medicore.hms.repository.NurseRepository;
import com.medicore.hms.repository.PharmacyDeliveryRepository;
import com.medicore.hms.repository.SecurityStaffRepository;
import com.medicore.hms.security.JwtTokenService;
import com.medicore.hms.service.TwilioOtpService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final HospitalAccountRepository accountRepository;
    private final OtpVerificationRepository otpRepository;
    private final TwilioOtpService twilioOtpService;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final NurseRepository nurseRepository;
    private final SecurityStaffRepository securityStaffRepository;
    private final CleaningStaffRepository cleaningStaffRepository;
    private final AppointmentRepository appointmentRepository;
    private final AdmissionRepository admissionRepository;
    private final FinanceBillRepository financeBillRepository;
    private final HospitalSettingsRepository hospitalSettingsRepository;
    private final OperationTheaterRepository operationTheaterRepository;
    private final DrugRepository drugRepository;
    private final PharmacyDeliveryRepository pharmacyDeliveryRepository;
    private final JwtTokenService jwtTokenService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private static final String LEGACY_WORKSPACE_PHONE = "8247892674";

    private static final Pattern PHONE_PATTERN = Pattern.compile("^[6-9]\\d{9}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^\\S+@\\S+\\.\\S+$");
    private static final Pattern PASSWORD_PATTERN =
            Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z\\d]).{8,15}$");

    public AuthController(
            HospitalAccountRepository accountRepository,
            OtpVerificationRepository otpRepository,
            TwilioOtpService twilioOtpService,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            NurseRepository nurseRepository,
            SecurityStaffRepository securityStaffRepository,
            CleaningStaffRepository cleaningStaffRepository,
            AppointmentRepository appointmentRepository,
            AdmissionRepository admissionRepository,
            FinanceBillRepository financeBillRepository,
            HospitalSettingsRepository hospitalSettingsRepository,
            OperationTheaterRepository operationTheaterRepository,
            DrugRepository drugRepository,
            PharmacyDeliveryRepository pharmacyDeliveryRepository,
            JwtTokenService jwtTokenService
    ) {
        this.accountRepository = accountRepository;
        this.otpRepository = otpRepository;
        this.twilioOtpService = twilioOtpService;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.nurseRepository = nurseRepository;
        this.securityStaffRepository = securityStaffRepository;
        this.cleaningStaffRepository = cleaningStaffRepository;
        this.appointmentRepository = appointmentRepository;
        this.admissionRepository = admissionRepository;
        this.financeBillRepository = financeBillRepository;
        this.hospitalSettingsRepository = hospitalSettingsRepository;
        this.operationTheaterRepository = operationTheaterRepository;
        this.drugRepository = drugRepository;
        this.pharmacyDeliveryRepository = pharmacyDeliveryRepository;
        this.jwtTokenService = jwtTokenService;
    }

    @PostMapping("/send-register-otp")
    public ResponseEntity<?> sendRegisterOtp(@RequestBody SendOtpRequest request) {
        if (request == null || isBlank(request.phone)) {
            return badRequest("Phone number is required.");
        }

        String phone = request.phone.trim();

        if (!PHONE_PATTERN.matcher(phone).matches()) {
            return badRequest("Enter valid 10 digit mobile number.");
        }

        if (accountRepository.existsByPhone(phone)) {
            return badRequest("Mobile number already registered.");
        }

        try {
            twilioOtpService.sendOtp(phone);
        } catch (Exception ex) {
            return badRequest(ex.getMessage() != null ? ex.getMessage() : "Unable to send OTP.");
        }

        OtpVerification record = new OtpVerification();
        record.identifier = phone;
        record.otp = "TWILIO";
        record.purpose = "REGISTER";
        record.verified = false;
        record.expiresAt = LocalDateTime.now().plusMinutes(10);
        otpRepository.save(record);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "OTP sent successfully.");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-register-otp")
    public ResponseEntity<?> verifyRegisterOtp(@RequestBody VerifyOtpRequest request) {
        if (request == null || isBlank(request.phone) || isBlank(request.otp)) {
            return badRequest("Phone and OTP are required.");
        }

        String phone = request.phone.trim();

        boolean verified;
        try {
            verified = twilioOtpService.verifyOtp(phone, request.otp.trim());
        } catch (Exception ex) {
            return badRequest(ex.getMessage() != null ? ex.getMessage() : "Unable to verify OTP.");
        }

        if (!verified) {
            return badRequest("Invalid OTP.");
        }

        Optional<OtpVerification> optionalOtp =
                otpRepository.findTopByIdentifierAndPurposeOrderByCreatedAtDesc(phone, "REGISTER");

        if (optionalOtp.isEmpty()) {
            return badRequest("OTP not found. Please request a new OTP.");
        }

        OtpVerification record = optionalOtp.get();

        if (record.expiresAt != null && record.expiresAt.isBefore(LocalDateTime.now())) {
            return badRequest("OTP expired. Please request a new OTP.");
        }

        record.verified = true;
        otpRepository.save(record);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Mobile number verified successfully.");
        response.put("verified", true);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        String error = validateRegister(request);

        if (error != null) {
            return badRequest(error);
        }

        String phone = request.phone.trim();
        String email = request.email.trim().toLowerCase();

        Optional<OtpVerification> optionalOtp =
                otpRepository.findTopByIdentifierAndPurposeOrderByCreatedAtDesc(phone, "REGISTER");

        if (optionalOtp.isEmpty() || !Boolean.TRUE.equals(optionalOtp.get().verified)) {
            return badRequest("Mobile number is not verified.");
        }

        if (accountRepository.existsByEmailIgnoreCase(email)) {
            return badRequest("Email already registered.");
        }

        if (accountRepository.existsByPhone(phone)) {
            return badRequest("Mobile number already registered.");
        }

        HospitalAccount account = new HospitalAccount();
        account.hospitalName = request.hospitalName.trim();
        account.email = email;
        account.phone = phone;
        account.passwordHash = passwordEncoder.encode(request.password);
        account.status = "Active";

        HospitalAccount saved = accountRepository.save(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Account created successfully.");
        response.put("user", toUser(saved));
        response.put("token", jwtTokenService.generateToken(saved));

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        if (request == null || isBlank(request.identifier) || isBlank(request.password)) {
            return badRequest("Email/mobile and password are required.");
        }

        String identifier = request.identifier.trim();

        Optional<HospitalAccount> optionalAccount =
                identifier.contains("@")
                        ? accountRepository.findByEmailIgnoreCase(identifier.toLowerCase())
                        : accountRepository.findByPhone(identifier);

        if (optionalAccount.isEmpty()) {
            return badRequest("Your number does not have an account. Register first.");
        }

        HospitalAccount account = optionalAccount.get();

        if (!passwordEncoder.matches(request.password, account.passwordHash)) {
            return unauthorized("Wrong password.");
        }

        if (!"Active".equalsIgnoreCase(account.status)) {
            return badRequest("Account is not active.");
        }

        migrateLegacyDataIfNeeded(account.phone);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Login successful.");
        response.put("user", toUser(account));
        response.put("token", jwtTokenService.generateToken(account));

        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-forgot-otp")
    public ResponseEntity<?> sendForgotOtp(@RequestBody ForgotOtpRequest request) {
        if (request == null || isBlank(request.identifier)) {
            return badRequest("Email or mobile number is required.");
        }

        String identifier = request.identifier.trim();

        Optional<HospitalAccount> optionalAccount =
                identifier.contains("@")
                        ? accountRepository.findByEmailIgnoreCase(identifier.toLowerCase())
                        : accountRepository.findByPhone(identifier);

        if (optionalAccount.isEmpty()) {
            return badRequest("Account not found.");
        }

        HospitalAccount account = optionalAccount.get();

        try {
            twilioOtpService.sendOtp(account.phone);
        } catch (Exception ex) {
            return badRequest(ex.getMessage() != null ? ex.getMessage() : "Unable to send OTP.");
        }

        OtpVerification record = new OtpVerification();
        record.identifier = account.phone;
        record.otp = "TWILIO";
        record.purpose = "FORGOT_PASSWORD";
        record.verified = false;
        record.expiresAt = LocalDateTime.now().plusMinutes(10);
        otpRepository.save(record);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "OTP sent successfully.");
        response.put("phone", maskPhone(account.phone));

        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        if (request == null || isBlank(request.identifier)) {
            return badRequest("Email or mobile number is required.");
        }

        if (isBlank(request.otp)) {
            return badRequest("OTP is required.");
        }

        if (isBlank(request.newPassword) || isBlank(request.confirmPassword)) {
            return badRequest("New password and confirm password are required.");
        }

        if (!request.newPassword.equals(request.confirmPassword)) {
            return badRequest("New password and confirm password do not match.");
        }

        if (!PASSWORD_PATTERN.matcher(request.newPassword).matches()) {
            return badRequest("Password must be 8-15 characters and include uppercase, lowercase, number and special character.");
        }

        String identifier = request.identifier.trim();

        Optional<HospitalAccount> optionalAccount =
                identifier.contains("@")
                        ? accountRepository.findByEmailIgnoreCase(identifier.toLowerCase())
                        : accountRepository.findByPhone(identifier);

        if (optionalAccount.isEmpty()) {
            return badRequest("Account not found.");
        }

        HospitalAccount account = optionalAccount.get();

        boolean verified;
        try {
            verified = twilioOtpService.verifyOtp(account.phone, request.otp.trim());
        } catch (Exception ex) {
            return badRequest(ex.getMessage() != null ? ex.getMessage() : "Unable to verify OTP.");
        }

        if (!verified) {
            return badRequest("Invalid OTP.");
        }

        Optional<OtpVerification> optionalOtp =
                otpRepository.findTopByIdentifierAndPurposeOrderByCreatedAtDesc(
                        account.phone,
                        "FORGOT_PASSWORD"
                );

        if (optionalOtp.isEmpty()) {
            return badRequest("OTP not found. Please request a new OTP.");
        }

        OtpVerification record = optionalOtp.get();

        if (record.expiresAt != null && record.expiresAt.isBefore(LocalDateTime.now())) {
            return badRequest("OTP expired. Please request a new OTP.");
        }

        record.verified = true;
        otpRepository.save(record);

        account.passwordHash = passwordEncoder.encode(request.newPassword);
        accountRepository.save(account);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Password updated successfully.");

        return ResponseEntity.ok(response);
    }

    private String validateRegister(RegisterRequest request) {
        if (request == null) {
            return "Registration data is required.";
        }

        if (isBlank(request.hospitalName)) {
            return "Hospital name is required.";
        }

        if (isBlank(request.email)) {
            return "Email is required.";
        }

        if (!EMAIL_PATTERN.matcher(request.email.trim()).matches()) {
            return "Invalid email address.";
        }

        if (isBlank(request.phone)) {
            return "Mobile number is required.";
        }

        if (!PHONE_PATTERN.matcher(request.phone.trim()).matches()) {
            return "Enter valid 10 digit mobile number.";
        }

        if (isBlank(request.password) || isBlank(request.confirmPassword)) {
            return "Password and confirm password are required.";
        }

        if (!request.password.equals(request.confirmPassword)) {
            return "Password and confirm password do not match.";
        }

        if (!PASSWORD_PATTERN.matcher(request.password).matches()) {
            return "Password must be 8-15 characters and include uppercase, lowercase, number and special character.";
        }

        return null;
    }

    private Map<String, Object> toUser(HospitalAccount account) {
        Map<String, Object> user = new LinkedHashMap<>();
        user.put("id", account.id);
        user.put("hospitalName", account.hospitalName);
        user.put("email", account.email);
        user.put("phone", account.phone);
        user.put("accountKey", account.phone);
        user.put("status", account.status);
        return user;
    }

    private void migrateLegacyDataIfNeeded(String accountKey) {
        String normalizedAccountKey = cleanAccountKey(accountKey);

        if (isBlank(normalizedAccountKey) || !LEGACY_WORKSPACE_PHONE.equals(normalizedAccountKey)) {
            return;
        }

        boolean migrated = false;
        migrated |= migratePatients(normalizedAccountKey);
        migrated |= migrateDoctors(normalizedAccountKey);
        migrated |= migrateNurses(normalizedAccountKey);
        migrated |= migrateSecurityStaff(normalizedAccountKey);
        migrated |= migrateCleaningStaff(normalizedAccountKey);
        migrated |= migrateAppointments(normalizedAccountKey);
        migrated |= migrateAdmissions(normalizedAccountKey);
        migrated |= migrateBills(normalizedAccountKey);
        migrated |= migrateOperationTheater(normalizedAccountKey);
        migrated |= migratePharmacyDrugs(normalizedAccountKey);
        migrated |= migratePharmacyDeliveries(normalizedAccountKey);
        migrated |= migrateSettings(normalizedAccountKey);

        if (migrated) {
            System.out.println("Migrated legacy unscoped data to account " + normalizedAccountKey);
        }
    }

    private boolean migratePatients(String accountKey) {
        List<Patient> items = patientRepository.findAll().stream()
                .filter(item -> isBlank(item.getAccountKey()))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.setAccountKey(accountKey));
        patientRepository.saveAll(items);
        return true;
    }

    private boolean migrateDoctors(String accountKey) {
        List<Doctor> items = doctorRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        doctorRepository.saveAll(items);
        return true;
    }

    private boolean migrateNurses(String accountKey) {
        List<Nurse> items = nurseRepository.findAll().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        nurseRepository.saveAll(items);
        return true;
    }

    private boolean migrateSecurityStaff(String accountKey) {
        List<SecurityStaff> items = securityStaffRepository.findAll().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        securityStaffRepository.saveAll(items);
        return true;
    }

    private boolean migrateCleaningStaff(String accountKey) {
        List<CleaningStaff> items = cleaningStaffRepository.findAll().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        cleaningStaffRepository.saveAll(items);
        return true;
    }

    private boolean migrateAppointments(String accountKey) {
        List<Appointment> items = appointmentRepository.findAll().stream()
                .filter(item -> isBlank(item.getAccountKey()))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.setAccountKey(accountKey));
        appointmentRepository.saveAll(items);
        return true;
    }

    private boolean migrateAdmissions(String accountKey) {
        List<Admission> items = admissionRepository.findAll().stream()
                .filter(item -> isBlank(item.getAccountKey()))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.setAccountKey(accountKey));
        admissionRepository.saveAll(items);
        return true;
    }

    private boolean migrateBills(String accountKey) {
        List<FinanceBill> items = financeBillRepository.findAll().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        financeBillRepository.saveAll(items);
        return true;
    }

    private boolean migrateOperationTheater(String accountKey) {
        List<OperationTheaterCase> items = operationTheaterRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        operationTheaterRepository.saveAll(items);
        return true;
    }

    private boolean migratePharmacyDrugs(String accountKey) {
        List<Drug> items = drugRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        drugRepository.saveAll(items);
        return true;
    }

    private boolean migratePharmacyDeliveries(String accountKey) {
        List<PharmacyDelivery> items = pharmacyDeliveryRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> isBlank(item.accountKey))
                .toList();

        if (items.isEmpty()) {
            return false;
        }

        items.forEach(item -> item.accountKey = accountKey);
        pharmacyDeliveryRepository.saveAll(items);
        return true;
    }

    private boolean migrateSettings(String accountKey) {
        Optional<HospitalSettings> optionalSettings = hospitalSettingsRepository.findAll().stream().findFirst();

        if (optionalSettings.isEmpty()) {
            return false;
        }

        HospitalSettings settings = optionalSettings.get();
        if (!isBlank(settings.accountKey)) {
            return false;
        }

        settings.accountKey = accountKey;
        hospitalSettingsRepository.save(settings);
        return true;
    }

    private boolean matchesAccount(String recordAccountKey, String requestAccountKey) {
        String stored = cleanAccountKey(recordAccountKey);
        String requested = cleanAccountKey(requestAccountKey);
        if (requested.isEmpty()) {
            return stored.isEmpty();
        }
        return requested.equalsIgnoreCase(stored);
    }

    private String cleanAccountKey(String accountKey) {
        return accountKey == null ? "" : accountKey.trim();
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) return "******";
        return "******" + phone.substring(phone.length() - 4);
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }

    private ResponseEntity<Map<String, String>> unauthorized(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    }

    public static class SendOtpRequest {
        public String phone;
    }

    public static class VerifyOtpRequest {
        public String phone;
        public String otp;
    }

    public static class RegisterRequest {
        public String hospitalName;
        public String email;
        public String phone;
        public String password;
        public String confirmPassword;
    }

    public static class LoginRequest {
        public String identifier;
        public String password;
    }

    public static class ForgotOtpRequest {
        public String identifier;
    }

    public static class ResetPasswordRequest {
        public String identifier;
        public String otp;
        public String newPassword;
        public String confirmPassword;
    }
}
