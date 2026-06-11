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

import com.medicore.hms.entity.CleaningStaff;
import com.medicore.hms.repository.CleaningStaffRepository;

@RestController
@RequestMapping("/api/cleaning-staff")
public class CleaningStaffController {

    private static final Pattern MOBILE_PATTERN = Pattern.compile("^\\d{10}$");

    private final CleaningStaffRepository repository;

    public CleaningStaffController(CleaningStaffRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody CleaningStaff staff) {
        if (
                isBlank(staff.name) ||
                isBlank(staff.employeeId) ||
                isBlank(staff.mobile) ||
                isBlank(staff.shift) ||
                isBlank(staff.assignedArea) ||
                isBlank(staff.supervisorName) ||
                isBlank(staff.startTime) ||
                isBlank(staff.endTime) ||
                isBlank(staff.address)
        ) {
            return badRequest("Please fill all required cleaning staff fields.");
        }

        if (!MOBILE_PATTERN.matcher(staff.mobile.trim()).matches()) {
            return badRequest("Mobile number must be exactly 10 digits.");
        }

        staff.status = isBlank(staff.status) ? "Active" : staff.status;
        staff.accountKey = cleanAccountKey(accountKey);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(staff));
    }

    @GetMapping
    public List<CleaningStaff> getAll(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return repository.findAll().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return repository.findById(id)
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> badRequest("Cleaning staff not found."));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody CleaningStaff staff) {
        return repository.findById(id)
                .filter(existing -> matchesAccount(existing.accountKey, accountKey))
                .<ResponseEntity<?>>map(existing -> {
                    if (
                            isBlank(staff.name) ||
                            isBlank(staff.employeeId) ||
                            isBlank(staff.mobile) ||
                            isBlank(staff.shift) ||
                            isBlank(staff.assignedArea) ||
                            isBlank(staff.supervisorName) ||
                            isBlank(staff.startTime) ||
                            isBlank(staff.endTime) ||
                            isBlank(staff.address)
                    ) {
                        return badRequest("Please fill all required cleaning staff fields.");
                    }

                    if (!MOBILE_PATTERN.matcher(staff.mobile.trim()).matches()) {
                        return badRequest("Mobile number must be exactly 10 digits.");
                    }

                    existing.name = staff.name.trim();
                    existing.employeeId = staff.employeeId.trim();
                    existing.mobile = staff.mobile.trim();
                    existing.email = staff.email == null ? null : staff.email.trim();
                    existing.shift = staff.shift.trim();
                    existing.assignedArea = staff.assignedArea.trim();
                    existing.supervisorName = staff.supervisorName.trim();
                    existing.startTime = staff.startTime.trim();
                    existing.endTime = staff.endTime.trim();
                    existing.address = staff.address.trim();
                    existing.status = isBlank(staff.status) ? existing.status : staff.status.trim();

                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElseGet(() -> badRequest("Cleaning staff not found."));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return repository.findById(id)
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .<ResponseEntity<?>>map(item -> {
                    repository.delete(item);
                    Map<String, String> response = new LinkedHashMap<>();
                    response.put("message", "Cleaning staff deleted successfully.");
                    return ResponseEntity.ok(response);
                })
                .orElseGet(() -> badRequest("Cleaning staff not found."));
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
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
}
