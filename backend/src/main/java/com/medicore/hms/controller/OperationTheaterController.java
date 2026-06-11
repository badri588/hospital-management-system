package com.medicore.hms.controller;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.OperationTheaterCase;
import com.medicore.hms.entity.Admission;
import com.medicore.hms.entity.Ward;
import com.medicore.hms.entity.WardTransfer;
import com.medicore.hms.repository.AdmissionRepository;
import com.medicore.hms.repository.OperationTheaterRepository;
import com.medicore.hms.repository.WardRepository;
import com.medicore.hms.repository.WardTransferRepository;

@RestController
@RequestMapping("/api/operations/theater")
@CrossOrigin(origins = "*")
public class OperationTheaterController {

    private final OperationTheaterRepository repository;
    private final WardRepository wardRepository;
    private final WardTransferRepository transferRepository;
    private final AdmissionRepository admissionRepository;

    public OperationTheaterController(
            OperationTheaterRepository repository,
            WardRepository wardRepository,
            WardTransferRepository transferRepository,
            AdmissionRepository admissionRepository
    ) {
        this.repository = repository;
        this.wardRepository = wardRepository;
        this.transferRepository = transferRepository;
        this.admissionRepository = admissionRepository;
    }

    @GetMapping
    public ResponseEntity<List<OperationTheaterCase>> getAll(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(filterByAccount(repository.findAllByOrderByCreatedAtDesc(), accountKey));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return repository.findById(id)
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> badRequest("Operation theater case not found."));
    }

    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody OperationTheaterCase request) {
        try {
            if (isBlank(request.patientName)
                    || isBlank(request.patientAge)
                    || isBlank(request.disease)
                    || isBlank(request.surgeonName)
                    || isBlank(request.operationName)
                    || isBlank(request.operationCategory)
                    || isBlank(request.department)
                    || isBlank(request.theaterName)) {
                return badRequest("Please fill all required operation theater fields.");
            }

            if (request.status == null || request.status.trim().isEmpty()) {
                request.status = "Scheduled";
            }

            if (request.priority == null || request.priority.trim().isEmpty()) {
                request.priority = "Routine";
            }

            request.accountKey = cleanAccountKey(accountKey);

            return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(request));
        } catch (Exception exception) {
            return serverError("Something went wrong while saving operation theater case.");
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return repository.findById(id)
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .<ResponseEntity<?>>map(item -> {
                    String previousStatus = item.status;
                    String status = body.get("status");
                    if (isBlank(status)) {
                        return badRequest("Status is required.");
                    }

                    item.status = status.trim();
                    if ("In Progress".equalsIgnoreCase(item.status) && item.startedAt == null) {
                        item.startedAt = LocalDateTime.now();
                    }
                    if ("Completed".equalsIgnoreCase(item.status)) {
                        item.completedAt = LocalDateTime.now();
                        if (!"Completed".equalsIgnoreCase(previousStatus)) {
                            recordGeneralWardTransfer(item);
                        }
                    }

                    return ResponseEntity.ok(repository.save(item));
                })
                .orElseGet(() -> badRequest("Operation theater case not found."));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        List<OperationTheaterCase> cases = filterByAccount(repository.findAllByOrderByCreatedAtDesc(), accountKey);

        long scheduled = cases.stream().filter(item -> "Scheduled".equalsIgnoreCase(item.status)).count();
        long inProgress = cases.stream().filter(item -> "In Progress".equalsIgnoreCase(item.status)).count();
        long completed = cases.stream().filter(item -> "Completed".equalsIgnoreCase(item.status)).count();
        long major = cases.stream().filter(item -> "Major Surgery".equalsIgnoreCase(item.operationCategory)).count();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalOperations", cases.size());
        response.put("scheduled", scheduled);
        response.put("inProgress", inProgress);
        response.put("completed", completed);
        response.put("majorOperations", major);

        return ResponseEntity.ok(response);
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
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

    private List<OperationTheaterCase> filterByAccount(
            List<OperationTheaterCase> cases,
            String accountKey) {
        return cases.stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();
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

    private void recordGeneralWardTransfer(OperationTheaterCase item) {
        if (item.patientId == null) {
            return;
        }

        String patientName = isBlank(item.patientName)
                ? "Patient " + item.patientId
                : item.patientName.trim();
        String fromWard = isBlank(item.theaterName) ? "Operation Theater" : item.theaterName.trim();
        String toWard = "General Ward";

        String transferStatus = "Transferred";

        Ward generalWard = wardRepository.findByNameIgnoreCase(toWard).orElse(null);
        if (generalWard != null) {
            int occupied = generalWard.occupied == null ? 0 : generalWard.occupied;
            int totalBeds = generalWard.totalBeds == null ? 0 : generalWard.totalBeds;

            if (occupied < totalBeds) {
                generalWard.occupied = occupied + 1;
                wardRepository.save(generalWard);
                syncActiveAdmissionWard(item.patientId, toWard);
            } else {
                transferStatus = "Awaiting Bed";
            }
        }

        WardTransfer transfer = new WardTransfer();
        transfer.patientId = item.patientId;
        transfer.patientName = patientName;
        transfer.fromWard = fromWard;
        transfer.toWard = toWard;
        transfer.reason = "Operation completed";
        transfer.status = transferStatus;
        transfer.accountKey = item.accountKey;
        transferRepository.save(transfer);
    }

    private void syncActiveAdmissionWard(Long patientId, String wardName) {
        if (patientId == null || isBlank(wardName)) {
            return;
        }

        admissionRepository.findByPatient_IdAndStatusIgnoreCaseOrderByCreatedAtDesc(patientId, "Admitted")
                .stream()
                .findFirst()
                .ifPresent(admission -> {
                    admission.setWardName(wardName.trim());
                    admissionRepository.save(admission);
                });
    }
}
