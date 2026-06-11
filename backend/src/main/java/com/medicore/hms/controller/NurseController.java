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

import com.medicore.hms.entity.Nurse;
import com.medicore.hms.repository.NurseRepository;

@RestController
@RequestMapping("/api/nurses")
public class NurseController {

    private static final Pattern MOBILE_PATTERN = Pattern.compile("^\\d{10}$");

    private final NurseRepository repository;

    public NurseController(NurseRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody Nurse nurse) {
        if (
                isBlank(nurse.name) ||
                isBlank(nurse.department) ||
                isBlank(nurse.qualification) ||
                isBlank(nurse.experience) ||
                isBlank(nurse.mobile) ||
                isBlank(nurse.shift) ||
                isBlank(nurse.wardName) ||
                isBlank(nurse.startTime) ||
                isBlank(nurse.endTime)
        ) {
            return badRequest("Please fill all required nurse fields.");
        }

        if (!MOBILE_PATTERN.matcher(nurse.mobile.trim()).matches()) {
            return badRequest("Mobile number must be exactly 10 digits.");
        }

        nurse.status = isBlank(nurse.status) ? "Active" : nurse.status;
        nurse.accountKey = cleanAccountKey(accountKey);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(nurse));
    }

    @GetMapping
    public List<Nurse> getAll(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return repository.findAll().stream()
                .filter(nurse -> matchesAccount(nurse.accountKey, accountKey))
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        return repository.findById(id)
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> badRequest("Nurse not found."));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody Nurse nurse) {
        return repository.findById(id)
                .filter(existing -> matchesAccount(existing.accountKey, accountKey))
                .<ResponseEntity<?>>map(existing -> {
                    if (
                            isBlank(nurse.name) ||
                            isBlank(nurse.department) ||
                            isBlank(nurse.qualification) ||
                            isBlank(nurse.experience) ||
                            isBlank(nurse.mobile) ||
                            isBlank(nurse.shift) ||
                            isBlank(nurse.wardName) ||
                            isBlank(nurse.startTime) ||
                            isBlank(nurse.endTime)
                    ) {
                        return badRequest("Please fill all required nurse fields.");
                    }

                    if (!MOBILE_PATTERN.matcher(nurse.mobile.trim()).matches()) {
                        return badRequest("Mobile number must be exactly 10 digits.");
                    }

                    existing.name = nurse.name.trim();
                    existing.department = nurse.department.trim();
                    existing.qualification = nurse.qualification.trim();
                    existing.experience = nurse.experience.trim();
                    existing.mobile = nurse.mobile.trim();
                    existing.email = nurse.email == null ? null : nurse.email.trim();
                    existing.shift = nurse.shift.trim();
                    existing.wardName = nurse.wardName.trim();
                    existing.startTime = nurse.startTime.trim();
                    existing.endTime = nurse.endTime.trim();
                    existing.profileImageUrl = nurse.profileImageUrl;
                    existing.status = isBlank(nurse.status) ? existing.status : nurse.status.trim();

                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElseGet(() -> badRequest("Nurse not found."));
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
                    response.put("message", "Nurse deleted successfully.");
                    return ResponseEntity.ok(response);
                })
                .orElseGet(() -> badRequest("Nurse not found."));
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
