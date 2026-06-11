package com.medicore.hms.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.FinancePinRequest;

@RestController
@RequestMapping("/api/finance/access")
@CrossOrigin(origins = "*")
public class FinanceAccessController {

    @Value("${finance.mpin:2468}")
    private String financeMpin;

    @PostMapping("/verify")
    public ResponseEntity<?> verify(@RequestBody FinancePinRequest request) {
        if (request == null || request.mpin == null || request.mpin.trim().isEmpty()) {
            return badRequest("MPIN is required.");
        }

        boolean valid = financeMpin != null && financeMpin.trim().equals(request.mpin.trim());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("valid", valid);
        response.put("message", valid ? "Finance access granted." : "Invalid MPIN.");

        return ResponseEntity.status(valid ? HttpStatus.OK : HttpStatus.UNAUTHORIZED).body(response);
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }
}
