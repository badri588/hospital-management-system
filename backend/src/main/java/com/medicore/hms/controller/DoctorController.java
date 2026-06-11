package com.medicore.hms.controller;

 
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.Doctor;
import com.medicore.hms.repository.DoctorRepository;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    private static final Pattern MOBILE_PATTERN = Pattern.compile("^\\d{10}$");

    private final DoctorRepository doctorRepository;

    public DoctorController(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }

    @PostMapping
    public ResponseEntity<?> createDoctor(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody Doctor doctor) {
        try {
            String error = validateDoctor(doctor);

            if (error != null) {
                return badRequest(error);
            }

            doctor.status = isBlank(doctor.status) ? "Active" : doctor.status.trim();
            doctor.accountKey = cleanAccountKey(accountKey);

            Doctor savedDoctor = doctorRepository.save(doctor);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedDoctor);
        } catch (Exception exception) {
            return serverError("Something went wrong while saving doctor.");
        }
    }

    @GetMapping
    public ResponseEntity<List<Doctor>> getAllDoctors(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(doctorRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(doctor -> matchesAccount(doctor.accountKey, accountKey))
                .toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDoctorById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return doctorRepository.findById(id)
                .filter(doctor -> matchesAccount(doctor.accountKey, accountKey))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> badRequest("Doctor not found."));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateDoctor(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody Doctor doctor) {
        return doctorRepository.findById(id)
                .filter(existing -> matchesAccount(existing.accountKey, accountKey))
                .<ResponseEntity<?>>map(existing -> {
                    String error = validateDoctor(doctor);

                    if (error != null) {
                        return badRequest(error);
                    }

                    existing.name = doctor.name.trim();
                    existing.department = doctor.department.trim();
                    existing.specialization = doctor.specialization.trim();
                    existing.qualification = doctor.qualification.trim();
                    existing.experience = doctor.experience.trim();
                    existing.mobile = doctor.mobile.trim();
                    existing.email = doctor.email == null ? null : doctor.email.trim();
                    existing.consultationFee = doctor.consultationFee.trim();
                    existing.availableDays = doctor.availableDays.trim();
                    existing.startTime = doctor.startTime.trim();
                    existing.endTime = doctor.endTime.trim();
                    existing.roomNo = doctor.roomNo.trim();
                    existing.profileImageUrl = doctor.profileImageUrl;
                    existing.status = isBlank(doctor.status) ? existing.status : doctor.status.trim();

                    return ResponseEntity.ok(doctorRepository.save(existing));
                })
                .orElseGet(() -> badRequest("Doctor not found."));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateDoctorStatus(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return doctorRepository.findById(id)
                .filter(doctor -> matchesAccount(doctor.accountKey, accountKey))
                .<ResponseEntity<?>>map(doctor -> {
                    String status = body.get("status");

                    if (isBlank(status)) {
                        return badRequest("Status is required.");
                    }

                    doctor.status = status.trim();
                    return ResponseEntity.ok(doctorRepository.save(doctor));
                })
                .orElseGet(() -> badRequest("Doctor not found."));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDoctor(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return doctorRepository.findById(id)
                .filter(doctor -> matchesAccount(doctor.accountKey, accountKey))
                .<ResponseEntity<?>>map(doctor -> {
                    doctorRepository.delete(doctor);
                    Map<String, String> response = new LinkedHashMap<>();
                    response.put("message", "Doctor deleted successfully.");
                    return ResponseEntity.ok(response);
                })
                .orElseGet(() -> badRequest("Doctor not found."));
    }

    private String validateDoctor(Doctor doctor) {
        if (doctor == null) {
            return "Doctor data is required.";
        }

        if (isBlank(doctor.name)) {
            return "Doctor name is required.";
        }

        if (isBlank(doctor.department)) {
            return "Department is required.";
        }

        if (isBlank(doctor.specialization)) {
            return "Specialization is required.";
        }

        if (isBlank(doctor.qualification)) {
            return "Qualification is required.";
        }

        if (isBlank(doctor.experience)) {
            return "Experience is required.";
        }

        if (isBlank(doctor.mobile)) {
            return "Mobile number is required.";
        }

        if (!MOBILE_PATTERN.matcher(doctor.mobile.trim()).matches()) {
            return "Mobile number must be exactly 10 digits.";
        }

        if (isBlank(doctor.consultationFee)) {
            return "Consultation fee is required.";
        }

        if (isBlank(doctor.availableDays)) {
            return "Available days are required.";
        }

        if (isBlank(doctor.startTime)) {
            return "Start time is required.";
        }

        if (isBlank(doctor.endTime)) {
            return "End time is required.";
        }

        if (isBlank(doctor.roomNo)) {
            return "Room number is required.";
        }

        return null;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }

    private ResponseEntity<Map<String, String>> serverError(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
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
}
