package com.medicore.hms.controller;

 
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.AdmissionRequest;
import com.medicore.hms.dto.AdmissionResponse;
import com.medicore.hms.dto.DischargeRequest;
import com.medicore.hms.service.AdmissionService;

@RestController
@RequestMapping("/api/admissions")
@CrossOrigin(origins = "*")
public class AdmissionController {

    private final AdmissionService admissionService;

    public AdmissionController(AdmissionService admissionService) {
        this.admissionService = admissionService;
    }

    @PostMapping
    public ResponseEntity<?> admitPatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody AdmissionRequest request) {
        try {
            AdmissionResponse response = admissionService.admitPatient(request, accountKey);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", exception.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", "Something went wrong while admitting patient.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping
    public ResponseEntity<List<AdmissionResponse>> getAllAdmissions(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(admissionService.getAllAdmissions(accountKey));
    }

    @GetMapping("/active")
    public ResponseEntity<List<AdmissionResponse>> getActiveAdmissions(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(admissionService.getActiveAdmissions(accountKey));
    }

    @GetMapping("/patient/{patientId}/active")
    public ResponseEntity<?> getActiveAdmissionByPatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long patientId) {
        return admissionService.getActiveAdmissionByPatient(patientId, accountKey)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> {
                    Map<String, String> error = new LinkedHashMap<>();
                    error.put("message", "Active admission not found for patient.");
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }

    @GetMapping("/discharged")
    public ResponseEntity<List<AdmissionResponse>> getDischargedAdmissions(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(admissionService.getDischargedAdmissions(accountKey));
    }

    @PostMapping("/{id}/discharge")
    public ResponseEntity<?> dischargePatient(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody DischargeRequest request
    ) {
        try {
            AdmissionResponse response = admissionService.dischargePatient(id, request, accountKey);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", exception.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception exception) {
            Map<String, String> error = new LinkedHashMap<>();
            error.put("message", "Something went wrong while discharging patient.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
