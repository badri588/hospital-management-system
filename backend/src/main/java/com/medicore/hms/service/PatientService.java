package com.medicore.hms.service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.medicore.hms.dto.PatientRequest;
import com.medicore.hms.dto.PatientResponse;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.repository.PatientRepository;

@Service
public class PatientService {

    private static final Pattern MOBILE_PATTERN = Pattern.compile("^[6-9]\\d{9}$");
    private static final DateTimeFormatter DOB_FORMATTER = DateTimeFormatter
            .ofPattern("dd-MM-uuuu")
            .withResolverStyle(ResolverStyle.STRICT);
    private static final Set<String> ALLOWED_GENDERS = Set.of("male", "female", "other");
    private static final Set<String> ALLOWED_BLOOD_GROUPS = Set.of(
            "A+",
            "A-",
            "B+",
            "B-",
            "AB+",
            "AB-",
            "O+",
            "O-");

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public PatientResponse createPatient(PatientRequest request, String accountKey) {
        validateRequiredFields(request);

        Patient patient = new Patient();
        patient.setFirstName(clean(request.getFirstName()));
        patient.setLastName(clean(request.getLastName()));
        patient.setGender(validateGender(clean(request.getGender())));
        patient.setDob(validateDob(clean(request.getDob())));
        patient.setAge(clean(request.getAge()));
        patient.setBloodGroup(validateBloodGroup(clean(request.getBloodGroup())));
        patient.setMobile(validateMobile(clean(request.getMobile())));
        patient.setEmail(clean(request.getEmail()));
        patient.setAddress(clean(request.getAddress()));
        patient.setEmergencyName(clean(request.getEmergencyName()));
        patient.setEmergencyPhone(validateOptionalMobile(clean(request.getEmergencyPhone())));
        patient.setInsuranceProvider(clean(request.getInsuranceProvider()));
        patient.setPolicyNumber(clean(request.getPolicyNumber()));
        patient.setAllergies(clean(request.getAllergies()));
        patient.setDiseases(clean(request.getDiseases()));
        patient.setMedications(clean(request.getMedications()));
        patient.setDepartment(clean(request.getDepartment(), "General"));
        patient.setStatus(clean(request.getStatus(), "Active"));
        patient.setAccountKey(clean(accountKey));

        Patient savedPatient = patientRepository.save(patient);
        savedPatient.setPatientCode(buildPatientCode(savedPatient.getId()));
        savedPatient = patientRepository.save(savedPatient);
        return new PatientResponse(savedPatient);
    }

    public List<PatientResponse> getAllPatients(String accountKey) {
        return patientRepository.findAll()
                .stream()
                .filter(patient -> matchesAccount(patient.getAccountKey(), accountKey))
                .map(PatientResponse::new)
                .toList();
    }

    public List<PatientResponse> getRecentPatients(String accountKey) {
        return patientRepository.findTop4ByOrderByCreatedAtDesc()
                .stream()
                .filter(patient -> matchesAccount(patient.getAccountKey(), accountKey))
                .map(PatientResponse::new)
                .toList();
    }

    public long getTotalPatients(String accountKey) {
        return patientRepository.findAll()
                .stream()
                .filter(patient -> matchesAccount(patient.getAccountKey(), accountKey))
                .count();
    }

    public PatientResponse getPatientById(Long id, String accountKey) {
        Patient patient = patientRepository.findById(id)
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .orElseThrow(() -> new IllegalArgumentException("Patient not found."));
        return new PatientResponse(patient);
    }

    public PatientResponse getPatientByCode(String patientCode, String accountKey) {
        Patient patient = findByCode(patientCode)
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .orElseThrow(() -> new IllegalArgumentException("Patient not found."));
        return new PatientResponse(patient);
    }

    public PatientResponse getPatientByIdentifier(String identifier, String accountKey) {
        Patient patient = resolvePatient(identifier)
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .orElseThrow(() -> new IllegalArgumentException("Patient not found."));
        return new PatientResponse(patient);
    }

    private void validateRequiredFields(PatientRequest request) {
        if (isBlank(request.getFirstName())
                || isBlank(request.getLastName())
                || isBlank(request.getGender())
                || isBlank(request.getAge())
                || isBlank(request.getBloodGroup())
                || isBlank(request.getMobile())
                || isBlank(request.getAddress())) {
            throw new IllegalArgumentException("Please fill all required patient fields.");
        }

        if (!isBlank(request.getGender()) && !ALLOWED_GENDERS.contains(request.getGender().trim().toLowerCase())) {
            throw new IllegalArgumentException("Gender must be Male, Female, or Other.");
        }

        if (!isBlank(request.getBloodGroup()) && !ALLOWED_BLOOD_GROUPS.contains(request.getBloodGroup().trim().toUpperCase())) {
            throw new IllegalArgumentException("Blood group must be one of A+, A-, B+, B-, AB+, AB-, O+, or O-.");
        }

        if (!isBlank(request.getDob()) && !isValidDob(request.getDob().trim())) {
            throw new IllegalArgumentException("Date of birth must be a valid date in dd-mm-yyyy format.");
        }

        if (!MOBILE_PATTERN.matcher(request.getMobile().trim()).matches()) {
            throw new IllegalArgumentException("Mobile number must be a valid 10-digit number.");
        }

        if (!isBlank(request.getEmergencyPhone()) && !MOBILE_PATTERN.matcher(request.getEmergencyPhone().trim()).matches()) {
            throw new IllegalArgumentException("Emergency contact number must be a valid 10-digit number.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private String clean(String value, String fallback) {
        String cleaned = clean(value);
        return cleaned.isEmpty() ? fallback : cleaned;
    }

    private String validateDob(String value) {
        if (isBlank(value)) {
            return "";
        }

        if (!isValidDob(value)) {
            throw new IllegalArgumentException("Date of birth must be a valid date in dd-mm-yyyy format.");
        }
        return value;
    }

    private boolean isValidDob(String value) {
        try {
            LocalDate.parse(value.trim(), DOB_FORMATTER);
            return true;
        } catch (DateTimeParseException exception) {
            return false;
        }
    }

    private String validateGender(String value) {
        if (isBlank(value)) {
            throw new IllegalArgumentException("Gender is required.");
        }

        String normalized = value.trim().toLowerCase();
        if (!ALLOWED_GENDERS.contains(normalized)) {
            throw new IllegalArgumentException("Gender must be Male, Female, or Other.");
        }

        return capitalize(normalized);
    }

    private String validateBloodGroup(String value) {
        if (isBlank(value)) {
            throw new IllegalArgumentException("Blood group is required.");
        }

        String normalized = value.trim().toUpperCase();
        if (!ALLOWED_BLOOD_GROUPS.contains(normalized)) {
            throw new IllegalArgumentException("Blood group must be one of A+, A-, B+, B-, AB+, AB-, O+, or O-.");
        }

        return normalized;
    }

    private String validateMobile(String value) {
        if (isBlank(value)) {
            throw new IllegalArgumentException("Mobile number is required.");
        }

        if (!MOBILE_PATTERN.matcher(value).matches()) {
            throw new IllegalArgumentException("Mobile number must be a valid 10-digit number.");
        }

        return value;
    }

    private String validateOptionalMobile(String value) {
        if (isBlank(value)) {
            return "";
        }

        if (!MOBILE_PATTERN.matcher(value).matches()) {
            throw new IllegalArgumentException("Emergency contact number must be a valid 10-digit number.");
        }

        return value;
    }

    private String capitalize(String value) {
        if (isBlank(value)) {
            return "";
        }

        return value.substring(0, 1).toUpperCase() + value.substring(1).toLowerCase();
    }

    private String buildPatientCode(Long id) {
        return id == null ? null : String.format("PAT-%04d", id);
    }

    private boolean matchesAccount(String recordAccountKey, String requestAccountKey) {
        String stored = clean(recordAccountKey);
        String requested = clean(requestAccountKey);
        if (requested.isEmpty()) {
            return stored.isEmpty();
        }
        return requested.equalsIgnoreCase(stored);
    }

    private java.util.Optional<Patient> resolvePatient(String identifier) {
        if (isBlank(identifier)) {
            return java.util.Optional.empty();
        }

        String value = identifier.trim();

        if (value.matches("^\\d+$")) {
            try {
                Long id = Long.valueOf(value);
                return patientRepository.findById(id);
            } catch (NumberFormatException ignored) {
                // fall through to code lookup
            }
        }

        java.util.Optional<Patient> byCode = findByCode(value);
        if (byCode.isPresent()) {
            return byCode;
        }

        String lowered = value.toLowerCase();
        return patientRepository.findAll().stream()
                .filter(patient -> {
                    String firstName = safe(patient.getFirstName()).toLowerCase();
                    String lastName = safe(patient.getLastName()).toLowerCase();
                    String fullName = (firstName + " " + lastName).trim();
                    return fullName.equals(lowered)
                            || fullName.contains(lowered)
                            || firstName.equals(lowered)
                            || lastName.equals(lowered)
                            || safe(patient.getMobile()).equals(value)
                            || safe(patient.getEmergencyPhone()).equals(value);
                })
                .findFirst();
    }

    private java.util.Optional<Patient> findByCode(String patientCode) {
        if (isBlank(patientCode)) {
            return java.util.Optional.empty();
        }

        String normalized = patientCode.trim().toUpperCase();
        return patientRepository.findByPatientCodeIgnoreCase(normalized);
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }
}
