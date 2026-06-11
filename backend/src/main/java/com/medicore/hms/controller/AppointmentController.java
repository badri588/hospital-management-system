package com.medicore.hms.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.Appointment;
import com.medicore.hms.repository.AppointmentRepository;
import com.medicore.hms.service.AppointmentSmsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "*")
public class AppointmentController {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentController.class);

    private final AppointmentRepository repository;
    private final AppointmentSmsService appointmentSmsService;

    public AppointmentController(AppointmentRepository repository, AppointmentSmsService appointmentSmsService) {
        this.repository = repository;
        this.appointmentSmsService = appointmentSmsService;
    }

    @GetMapping
    public ResponseEntity<List<Appointment>> getAll(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(repository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .toList());
    }

    @GetMapping("/doctor/{doctorName}")
    public ResponseEntity<List<Appointment>> getByDoctor(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String doctorName) {
        if (isBlank(doctorName)) {
            return ResponseEntity.ok(List.of());
        }

        return ResponseEntity.ok(repository.findAllByDoctorNameIgnoreCaseOrderByCreatedAtDesc(doctorName.trim()).stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .toList());
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        List<Appointment> items = repository.findAll().stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .toList();
        long confirmed = items.stream().filter(item -> "Confirmed".equalsIgnoreCase(item.getStatus())).count();
        long pending = items.stream().filter(item -> "Pending".equalsIgnoreCase(item.getStatus())).count();
        long cancelled = items.stream().filter(item -> "Cancelled".equalsIgnoreCase(item.getStatus())).count();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalAppointments", items.size());
        response.put("confirmed", confirmed);
        response.put("pending", pending);
        response.put("cancelled", cancelled);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody Appointment request) {
        try {
            validate(request);
            if (request.getStatus() == null || request.getStatus().trim().isEmpty()) {
                request.setStatus("Confirmed");
            }
            request.setAccountKey(cleanAccountKey(accountKey));
            Appointment saved = repository.save(request);

            try {
                appointmentSmsService.sendBookingConfirmation(saved);
            } catch (Exception smsException) {
                logger.warn("Appointment SMS could not be sent for appointment id {}: {}",
                        saved.getId(),
                        smsException.getMessage());
            }

            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while saving appointment.");
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return repository.findById(id)
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .<ResponseEntity<?>>map(item -> {
                    String status = body.get("status");
                    if (isBlank(status)) {
                        return badRequest("Status is required.");
                    }
                    item.setStatus(status.trim());
                    return ResponseEntity.ok(repository.save(item));
                })
                .orElseGet(() -> badRequest("Appointment not found."));
    }

    private void validate(Appointment request) {
        if (isBlank(request.getPatientName())
                || isBlank(request.getMobileNumber())
                || isBlank(request.getAppointmentDate())
                || isBlank(request.getAppointmentTime())
                || isBlank(request.getDoctorName())
                || isBlank(request.getVisitType())
                || isBlank(request.getSymptoms())) {
            throw new IllegalArgumentException("Please fill all required appointment fields.");
        }

        if (!request.getMobileNumber().matches("^\\d{10}$")) {
            throw new IllegalArgumentException("Mobile number must be 10 digits.");
        }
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
