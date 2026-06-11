package com.medicore.hms.controller;

 
import java.util.LinkedHashMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.Admission;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.entity.Ward;
import com.medicore.hms.entity.WardTransfer;
import com.medicore.hms.repository.AdmissionRepository;
import com.medicore.hms.repository.PatientRepository;
import com.medicore.hms.repository.WardRepository;
import com.medicore.hms.repository.WardTransferRepository;

import jakarta.annotation.PostConstruct;
import jakarta.transaction.Transactional;

@RestController
@RequestMapping("/api/wards")
public class WardController {

    private final WardRepository wardRepository;
    private final WardTransferRepository transferRepository;
    private final PatientRepository patientRepository;
    private final AdmissionRepository admissionRepository;

    public WardController(
            WardRepository wardRepository,
            WardTransferRepository transferRepository,
            PatientRepository patientRepository,
            AdmissionRepository admissionRepository
    ) {
        this.wardRepository = wardRepository;
        this.transferRepository = transferRepository;
        this.patientRepository = patientRepository;
        this.admissionRepository = admissionRepository;
    }

    @PostConstruct
    public void seedWards() {
        if (wardRepository.count() > 0) {
            return;
        }

        createWard("General Ward", 60, 38, 3, 2, 0);
        createWard("ICU Unit", 20, 16, 1, 1, 7);
        createWard("Ward B (Cardio)", 35, 24, 2, 1, 2);
        createWard("Emergency Ward", 25, 18, 1, 2, 3);
        createWard("Pediatric Ward", 30, 17, 2, 1, 0);
        createWard("Maternity Ward", 28, 20, 1, 2, 0);
    }

    private void createWard(
            String name,
            Integer totalBeds,
            Integer occupied,
            Integer underCleaning,
            Integer reservedBeds,
            Integer criticalBeds
    ) {
        Ward ward = new Ward();
        ward.name = name;
        ward.totalBeds = totalBeds;
        ward.occupied = occupied;
        ward.underCleaning = underCleaning;
        ward.reservedBeds = reservedBeds;
        ward.criticalBeds = criticalBeds;
        ward.status = "Active";
        wardRepository.save(ward);
    }

    @GetMapping
    public ResponseEntity<List<Ward>> getAllWards(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(buildLiveWards(accountKey));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getWardById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return wardRepository.findById(id)
                .<ResponseEntity<?>>map(ward -> ResponseEntity.ok(copyWard(ward, liveOccupiedForWard(ward.name, accountKey))))
                .orElseGet(() -> badRequest("Ward not found."));
    }

    @PostMapping
    public ResponseEntity<?> createWard(@RequestBody Ward ward) {
        try {
            String error = validateWard(ward);

            if (error != null) {
                return badRequest(error);
            }

            if (ward.occupied > ward.totalBeds) {
                return badRequest("Occupied beds cannot be greater than total beds.");
            }

            Ward savedWard = wardRepository.save(ward);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedWard);
        } catch (Exception exception) {
            return serverError("Something went wrong while saving ward.");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateWard(@PathVariable Long id, @RequestBody Ward request) {
        try {
            return wardRepository.findById(id)
                    .<ResponseEntity<?>>map(ward -> {
                        if (isBlank(request.name)) {
                            return badRequest("Ward name is required.");
                        }

                        if (request.totalBeds == null || request.totalBeds < 0) {
                            return badRequest("Valid total beds are required.");
                        }

                        if (request.occupied == null || request.occupied < 0) {
                            return badRequest("Valid occupied beds are required.");
                        }

                        if (request.occupied > request.totalBeds) {
                            return badRequest("Occupied beds cannot be greater than total beds.");
                        }

                        ward.name = request.name.trim();
                        ward.totalBeds = request.totalBeds;
                        ward.occupied = request.occupied;
                        ward.underCleaning = request.underCleaning == null ? 0 : request.underCleaning;
                        ward.reservedBeds = request.reservedBeds == null ? 0 : request.reservedBeds;
                        ward.criticalBeds = request.criticalBeds == null ? 0 : request.criticalBeds;
                        ward.status = isBlank(request.status) ? "Active" : request.status.trim();

                        return ResponseEntity.ok(wardRepository.save(ward));
                    })
                    .orElseGet(() -> badRequest("Ward not found."));
        } catch (Exception exception) {
            return serverError("Something went wrong while updating ward.");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteWard(@PathVariable Long id) {
        if (!wardRepository.existsById(id)) {
            return badRequest("Ward not found.");
        }

        wardRepository.deleteById(id);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Ward deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getWardSummary(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        List<Ward> wards = buildLiveWards(accountKey);

        int totalBeds = wards.stream()
                .mapToInt(ward -> ward.totalBeds == null ? 0 : ward.totalBeds)
                .sum();

        int occupied = wards.stream()
                .mapToInt(ward -> ward.occupied == null ? 0 : ward.occupied)
                .sum();

        int available = totalBeds - occupied;

        int occupancyPercent = totalBeds == 0
                ? 0
                : Math.round((occupied * 100f) / totalBeds);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalBeds", totalBeds);
        response.put("occupied", occupied);
        response.put("available", available);
        response.put("occupancyPercent", occupancyPercent);
        response.put("totalWards", wards.size());

        return ResponseEntity.ok(response);
    }

    @Transactional
    @PostMapping("/transfers")
    public ResponseEntity<?> transferPatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody WardTransferRequest request) {
        try {
            if (isBlank(request.patient)) {
                return badRequest("Patient is required.");
            }

            if (isBlank(request.from)) {
                return badRequest("From ward is required.");
            }

            if (isBlank(request.to)) {
                return badRequest("To ward is required.");
            }

            if (request.from.trim().equalsIgnoreCase(request.to.trim())) {
                return badRequest("From and To ward must be different.");
            }

            Ward fromWard = wardRepository.findByNameIgnoreCase(request.from.trim())
                    .orElseThrow(() -> new IllegalArgumentException("From ward not found."));

            Ward toWard = wardRepository.findByNameIgnoreCase(request.to.trim())
                    .orElseThrow(() -> new IllegalArgumentException("To ward not found."));

            int toTotalBeds = toWard.totalBeds == null ? 0 : toWard.totalBeds;
            int toOccupied = toWard.occupied == null ? 0 : toWard.occupied;

            if (toOccupied >= toTotalBeds) {
                return badRequest("No beds available in selected destination ward.");
            }

            int fromOccupied = fromWard.occupied == null ? 0 : fromWard.occupied;

            if (fromOccupied > 0) {
                fromWard.occupied = fromOccupied - 1;
            }

            toWard.occupied = toOccupied + 1;

            wardRepository.save(fromWard);
            wardRepository.save(toWard);
            syncActiveAdmissionWard(request.patientId, toWard.name, accountKey);

            WardTransfer transfer = new WardTransfer();
            transfer.patientName = request.patient.trim();
            transfer.patientId = request.patientId;
            transfer.fromWard = fromWard.name;
            transfer.toWard = toWard.name;
            transfer.reason = clean(request.reason);
            transfer.status = "Transferred";
            transfer.accountKey = cleanAccountKey(accountKey);

            WardTransfer savedTransfer = transferRepository.save(transfer);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedTransfer);
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while transferring patient.");
        }
    }

    @PostMapping("/transfers/by-patient-id")
    @Transactional
    public ResponseEntity<?> transferPatientById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody WardTransferByPatientIdRequest request) {
        try {
            if (request.patientId == null) {
                return badRequest("Patient ID is required.");
            }

            Patient patient = patientRepository.findById(request.patientId)
                    .orElseThrow(() -> new IllegalArgumentException("Patient not found."));

            WardTransferRequest transferRequest = new WardTransferRequest();
            transferRequest.patientId = patient.getId();
            transferRequest.patient = fullName(patient);
            transferRequest.from = request.from;
            transferRequest.to = request.to;
            transferRequest.reason = request.reason;

            return transferPatient(accountKey, transferRequest);
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while transferring patient.");
        }
    }

    @GetMapping("/transfers")
    public ResponseEntity<List<WardTransfer>> getTransfers(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(transferRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList());
    }

    @GetMapping("/transfers/patient/{patientId}")
    public ResponseEntity<List<WardTransfer>> getTransfersByPatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long patientId) {
        return ResponseEntity.ok(transferRepository.findByPatientIdOrderByCreatedAtDesc(patientId).stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList());
    }

    private String validateWard(Ward ward) {
        if (ward == null) {
            return "Ward data is required.";
        }

        if (isBlank(ward.name)) {
            return "Ward name is required.";
        }

        if (ward.totalBeds == null || ward.totalBeds < 0) {
            return "Valid total beds are required.";
        }

        if (ward.occupied == null || ward.occupied < 0) {
            return "Valid occupied beds are required.";
        }

        return null;
    }

    private String fullName(Patient patient) {
        String firstName = patient.getFirstName() == null ? "" : patient.getFirstName().trim();
        String lastName = patient.getLastName() == null ? "" : patient.getLastName().trim();
        return (firstName + " " + lastName).trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private List<Ward> buildLiveWards(String accountKey) {
        Map<String, Integer> occupancy = buildLiveOccupancyMap(accountKey);

        return wardRepository.findAllByOrderByNameAsc().stream()
                .map(ward -> copyWard(ward, occupancy.getOrDefault(normalizeWardName(ward.name), 0)))
                .toList();
    }

    private Map<String, Integer> buildLiveOccupancyMap(String accountKey) {
        Map<String, Integer> occupancy = new HashMap<>();

        admissionRepository.findByStatusIgnoreCaseOrderByCreatedAtDesc("Admitted").stream()
                .filter(admission -> matchesAccount(admission.getAccountKey(), accountKey))
                .forEach(admission -> {
                    String wardName = normalizeWardName(admission.getWardName());
                    if (!wardName.isEmpty()) {
                        occupancy.merge(wardName, 1, Integer::sum);
                    }
                });

        return occupancy;
    }

    private int liveOccupiedForWard(String wardName, String accountKey) {
        return buildLiveOccupancyMap(accountKey).getOrDefault(normalizeWardName(wardName), 0);
    }

    private Ward copyWard(Ward source, int occupied) {
        Ward copy = new Ward();
        copy.id = source.id;
        copy.name = source.name;
        copy.totalBeds = source.totalBeds;
        copy.occupied = occupied;
        copy.underCleaning = source.underCleaning;
        copy.reservedBeds = source.reservedBeds;
        copy.criticalBeds = source.criticalBeds;
        copy.status = source.status;
        copy.createdAt = source.createdAt;
        copy.updatedAt = source.updatedAt;
        return copy;
    }

    private void syncActiveAdmissionWard(Long patientId, String wardName, String accountKey) {
        if (patientId == null || isBlank(wardName)) {
            return;
        }

        admissionRepository.findByPatient_IdAndStatusIgnoreCaseOrderByCreatedAtDesc(patientId, "Admitted")
                .stream()
                .filter(admission -> matchesAccount(admission.getAccountKey(), accountKey))
                .findFirst()
                .ifPresent(admission -> {
                    admission.setWardName(wardName.trim());
                    admissionRepository.save(admission);
                });
    }

    private String normalizeWardName(String wardName) {
        return wardName == null ? "" : wardName.trim().toLowerCase(Locale.ENGLISH);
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

    public static class WardTransferRequest {
        public Long patientId;
        public String patient;
        public String from;
        public String to;
        public String reason;
    }

    public static class WardTransferByPatientIdRequest {
        public Long patientId;
        public String from;
        public String to;
        public String reason;
    }
}
