package com.medicore.hms.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.BloodBankStock;
import com.medicore.hms.entity.BloodBankTransaction;
import com.medicore.hms.repository.BloodBankStockRepository;
import com.medicore.hms.repository.BloodBankTransactionRepository;

@RestController
@RequestMapping("/api/blood-bank")
@CrossOrigin(origins = "*")
public class BloodBankController {

    private final BloodBankStockRepository stockRepository;
    private final BloodBankTransactionRepository transactionRepository;

    public BloodBankController(
            BloodBankStockRepository stockRepository,
            BloodBankTransactionRepository transactionRepository
    ) {
        this.stockRepository = stockRepository;
        this.transactionRepository = transactionRepository;
    }

    @GetMapping("/stocks")
    public ResponseEntity<List<BloodBankStock>> stocks() {
        return ResponseEntity.ok(stockRepository.findAll());
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<BloodBankTransaction>> transactions() {
        return ResponseEntity.ok(transactionRepository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary() {
        List<BloodBankStock> stocks = stockRepository.findAll();
        List<BloodBankTransaction> transactions = transactionRepository.findAll();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalGroups", stocks.size());
        response.put("totalUnits", stocks.stream().mapToInt(item -> safeInt(item.getUnitsAvailable())).sum());
        response.put("donationCount", transactions.stream().filter(t -> "Donation".equalsIgnoreCase(t.getTransactionType())).count());
        response.put("exchangeCount", transactions.stream().filter(t -> "Exchange".equalsIgnoreCase(t.getTransactionType())).count());
        response.put("requestCount", transactions.stream().filter(t -> "Patient Request".equalsIgnoreCase(t.getTransactionType())).count());
        response.put("activeDonors", stocks.stream().mapToInt(item -> safeInt(item.getDonorCount())).sum());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/donations")
    @Transactional
    public ResponseEntity<?> addDonation(@RequestBody BloodBankTransaction request) {
        try {
            validateDonation(request);
            BloodBankStock stock = stockRepository.findByBloodGroupIgnoreCase(request.getBloodGroup())
                    .orElseGet(() -> {
                        BloodBankStock fresh = new BloodBankStock();
                        fresh.setBloodGroup(request.getBloodGroup().trim().toUpperCase());
                        fresh.setUnitsAvailable(0);
                        fresh.setDonorCount(0);
                        return fresh;
                    });

            stock.setBloodGroup(request.getBloodGroup().trim().toUpperCase());
            stock.setUnitsAvailable(safeInt(stock.getUnitsAvailable()) + request.getUnits());
            stock.setDonorCount(safeInt(stock.getDonorCount()) + 1);
            stockRepository.save(stock);

            request.setTransactionType("Donation");
            request.setBloodGroup(stock.getBloodGroup());
            request.setStatus("Completed");
            return ResponseEntity.status(HttpStatus.CREATED).body(transactionRepository.save(request));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while saving blood donation.");
        }
    }

    @PostMapping("/exchanges")
    @Transactional
    public ResponseEntity<?> addExchange(@RequestBody BloodBankTransaction request) {
        try {
            validateExchange(request);
            BloodBankStock stock = stockRepository.findByBloodGroupIgnoreCase(request.getBloodGroup())
                    .orElseThrow(() -> new IllegalArgumentException("Blood group stock not found."));

            if (safeInt(stock.getUnitsAvailable()) < request.getUnits()) {
                throw new IllegalArgumentException("Not enough stock available for exchange.");
            }

            stock.setUnitsAvailable(safeInt(stock.getUnitsAvailable()) - request.getUnits());
            stockRepository.save(stock);

            request.setTransactionType("Exchange");
            request.setBloodGroup(stock.getBloodGroup());
            request.setStatus("Completed");
            return ResponseEntity.status(HttpStatus.CREATED).body(transactionRepository.save(request));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while saving blood exchange.");
        }
    }

    @PostMapping("/requests")
    @Transactional
    public ResponseEntity<?> addRequest(@RequestBody BloodBankTransaction request) {
        try {
            validateRequest(request);
            request.setTransactionType("Patient Request");
            request.setStatus("Pending");
            request.setBloodGroup(isBlank(request.getBloodGroup())
                    ? request.getRequiredBloodGroup()
                    : request.getBloodGroup().trim().toUpperCase());
            request.setRequiredBloodGroup(request.getRequiredBloodGroup().trim().toUpperCase());
            return ResponseEntity.status(HttpStatus.CREATED).body(transactionRepository.save(request));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while saving blood request.");
        }
    }

    private void validateDonation(BloodBankTransaction request) {
        if (isBlank(request.getBloodGroup())
                || isBlank(request.getDonorName())
                || isBlank(request.getMobileNumber())
                || request.getUnits() == null
                || request.getUnits() <= 0) {
            throw new IllegalArgumentException("Please fill all required donation fields.");
        }

        if (!request.getMobileNumber().matches("^\\d{10}$")) {
            throw new IllegalArgumentException("Mobile number must be 10 digits.");
        }
    }

    private void validateExchange(BloodBankTransaction request) {
        if (isBlank(request.getBloodGroup())
                || isBlank(request.getPatientName())
                || request.getUnits() == null
                || request.getUnits() <= 0) {
            throw new IllegalArgumentException("Please fill all required exchange fields.");
        }
    }

    private void validateRequest(BloodBankTransaction request) {
        if (isBlank(request.getPatientName())
                || isBlank(request.getPatientAge())
                || isBlank(request.getBloodGroup())
                || isBlank(request.getRequiredBloodGroup())
                || request.getUnits() == null
                || request.getUnits() <= 0) {
            throw new IllegalArgumentException("Please fill all required blood request fields.");
        }
    }

    private int safeInt(Integer value) {
        return value == null ? 0 : value;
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
}
