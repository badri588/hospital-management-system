package com.medicore.hms.controller;

 
import com.medicore.hms.dto.PatientRequest;
import com.medicore.hms.dto.PatientResponse;
import com.medicore.hms.service.PatientService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "*")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @PostMapping
    public ResponseEntity<?> createPatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody PatientRequest request) {
        try {
            PatientResponse response = patientService.createPatient(request, accountKey);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", exception.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", "Something went wrong while saving patient.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping
    public ResponseEntity<List<PatientResponse>> getAllPatients(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(patientService.getAllPatients(accountKey));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<PatientResponse>> getRecentPatients(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(patientService.getRecentPatients(accountKey));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPatientById(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        try {
            return ResponseEntity.ok(patientService.getPatientById(id, accountKey));
        } catch (IllegalArgumentException exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", exception.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }

    @GetMapping("/code/{patientCode}")
    public ResponseEntity<?> getPatientByCode(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String patientCode) {
        try {
            return ResponseEntity.ok(patientService.getPatientByCode(patientCode, accountKey));
        } catch (IllegalArgumentException exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", exception.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }

    @GetMapping("/lookup/{identifier}")
    public ResponseEntity<?> lookupPatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String identifier) {
        try {
            return ResponseEntity.ok(patientService.getPatientByIdentifier(identifier, accountKey));
        } catch (IllegalArgumentException exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", exception.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }
}
