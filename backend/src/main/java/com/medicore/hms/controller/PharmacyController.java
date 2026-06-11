package com.medicore.hms.controller;

 
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.DrugRequest;
import com.medicore.hms.dto.PharmacyDeliveryRequest;
import com.medicore.hms.entity.Drug;
import com.medicore.hms.entity.PharmacyDelivery;
import com.medicore.hms.repository.DrugRepository;
import com.medicore.hms.repository.PharmacyDeliveryRepository;

import jakarta.transaction.Transactional;

@RestController
@RequestMapping("/api/pharmacy")
public class PharmacyController {

    private final DrugRepository drugRepository;
    private final PharmacyDeliveryRepository deliveryRepository;

    public PharmacyController(
            DrugRepository drugRepository,
            PharmacyDeliveryRepository deliveryRepository
    ) {
        this.drugRepository = drugRepository;
        this.deliveryRepository = deliveryRepository;
    }

    @PostMapping("/drugs")
    @Transactional
    public ResponseEntity<?> createDrug(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody DrugRequest request) {
        String error = validateDrug(request);

        if (error != null) {
            return badRequest(error);
        }

        Drug drug = new Drug();
        copyDrug(request, drug);
        drug.accountKey = cleanAccountKey(accountKey);

        Drug saved = drugRepository.save(drug);
        saved.drugCode = "DRG-" + String.format("%05d", saved.id);
        saved = drugRepository.save(saved);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/drugs")
    public ResponseEntity<List<Drug>> getDrugs(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(filterDrugsByAccount(drugRepository.findAllByOrderByCreatedAtDesc(), accountKey));
    }

    @GetMapping("/drugs/search")
    public ResponseEntity<List<Drug>> searchDrugs(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestParam String query) {
        return ResponseEntity.ok(filterDrugsByAccount(
                drugRepository
                        .findByNameContainingIgnoreCaseOrGenericNameContainingIgnoreCaseOrDrugCodeContainingIgnoreCase(
                                query,
                                query,
                                query
                        ),
                accountKey));
    }

    @PutMapping("/drugs/{id}")
    public ResponseEntity<?> updateDrug(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id,
            @RequestBody DrugRequest request) {
        String error = validateDrug(request);

        if (error != null) {
            return badRequest(error);
        }

        return drugRepository.findById(id)
                .filter(drug -> matchesAccount(drug.accountKey, accountKey))
                .<ResponseEntity<?>>map(drug -> {
                    copyDrug(request, drug);
                    return ResponseEntity.ok(drugRepository.save(drug));
                })
                .orElseGet(() -> badRequest("Medicine not found."));
    }

    @DeleteMapping("/drugs/{id}")
    public ResponseEntity<?> deleteDrug(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable Long id) {
        if (drugRepository.findById(id).filter(drug -> matchesAccount(drug.accountKey, accountKey)).isEmpty()) {
            return badRequest("Medicine not found.");
        }

        drugRepository.deleteById(id);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Medicine deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/deliveries")
    @Transactional
    public ResponseEntity<?> createDelivery(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody PharmacyDeliveryRequest request) {
        if (request.drugId == null) {
            return badRequest("Medicine is required.");
        }

        if (isBlank(request.patientName)) {
            return badRequest("Patient name is required.");
        }

        if (request.quantity == null || request.quantity <= 0) {
            return badRequest("Valid quantity is required.");
        }

        Drug drug = drugRepository.findById(request.drugId)
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .orElse(null);

        if (drug == null) {
            return badRequest("Medicine not found.");
        }

        if (drug.stock == null || drug.stock < request.quantity) {
            return badRequest("Insufficient stock.");
        }

        BigDecimal unitPrice = drug.price == null ? BigDecimal.ZERO : drug.price;
        BigDecimal totalAmount = unitPrice.multiply(BigDecimal.valueOf(request.quantity));

        drug.stock = drug.stock - request.quantity;
        drugRepository.save(drug);

        PharmacyDelivery delivery = new PharmacyDelivery();
        delivery.patientId = request.patientId;
        delivery.patientName = request.patientName.trim();
        delivery.patientMobile = clean(request.patientMobile);
        delivery.drugId = drug.id;
        delivery.drugCode = drug.drugCode;
        delivery.medicineName = drug.name;
        delivery.quantity = request.quantity;
        delivery.unitPrice = unitPrice;
        delivery.totalAmount = totalAmount;
        delivery.paymentMode = isBlank(request.paymentMode) ? "Cash" : request.paymentMode.trim();
        delivery.paymentStatus = isBlank(request.paymentStatus) ? "Paid" : request.paymentStatus.trim();
        delivery.razorpayPaymentId = clean(request.razorpayPaymentId);
        delivery.deliveryStatus = "Delivered";
        delivery.accountKey = cleanAccountKey(accountKey);

        PharmacyDelivery saved = deliveryRepository.save(delivery);
        saved.deliveryNo = "MD-" + String.format("%05d", saved.id);
        saved = deliveryRepository.save(saved);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/deliveries")
    public ResponseEntity<List<PharmacyDelivery>> getDeliveries(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        return ResponseEntity.ok(filterDeliveriesByAccount(
                deliveryRepository.findAllByOrderByCreatedAtDesc(),
                accountKey));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        List<Drug> drugs = filterDrugsByAccount(drugRepository.findAll(), accountKey);

        long lowStock = drugs.stream()
                .filter(this::isLowStock)
                .count();

        long expiring = drugs.stream()
                .filter(this::isExpiringSoon)
                .count();

        long delivered = filterDeliveriesByAccount(deliveryRepository.findAll(), accountKey).stream()
                .filter(delivery -> "Delivered".equalsIgnoreCase(delivery.deliveryStatus))
                .count();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalMeds", drugs.size());
        response.put("lowStock", lowStock);
        response.put("expiring", expiring);
        response.put("delivered", delivered);

        return ResponseEntity.ok(response);
    }

    private String validateDrug(DrugRequest request) {
        if (request == null) return "Medicine data is required.";
        if (isBlank(request.name)) return "Brand name is required.";
        if (isBlank(request.genericName)) return "Generic name is required.";
        if (isBlank(request.category)) return "Category is required.";
        if (isBlank(request.dosageForm)) return "Dosage form is required.";
        if (isBlank(request.unit)) return "Unit is required.";
        if (request.stock == null || request.stock < 0) return "Valid stock is required.";
        return null;
    }

    private void copyDrug(DrugRequest request, Drug drug) {
        drug.name = request.name.trim();
        drug.genericName = request.genericName.trim();
        drug.category = clean(request.category);
        drug.dosageForm = clean(request.dosageForm);
        drug.strength = clean(request.strength);
        drug.unit = clean(request.unit);
        drug.purchasePrice = request.purchasePrice;
        drug.price = request.price;
        drug.batchNumber = clean(request.batchNumber);
        drug.manufacturerName = clean(request.manufacturerName);
        drug.expiry = clean(request.expiry);
        drug.stock = request.stock;
        drug.reorderLevel = request.reorderLevel == null ? 10 : request.reorderLevel;
        drug.rackLocation = clean(request.rackLocation);
    }

    private List<Drug> filterDrugsByAccount(List<Drug> drugs, String accountKey) {
        return drugs.stream()
                .filter(drug -> matchesAccount(drug.accountKey, accountKey))
                .collect(Collectors.toList());
    }

    private List<PharmacyDelivery> filterDeliveriesByAccount(List<PharmacyDelivery> deliveries, String accountKey) {
        return deliveries.stream()
                .filter(delivery -> matchesAccount(delivery.accountKey, accountKey))
                .collect(Collectors.toList());
    }

    private boolean isLowStock(Drug drug) {
        int stock = drug.stock == null ? 0 : drug.stock;
        int reorderLevel = drug.reorderLevel == null ? 10 : drug.reorderLevel;
        return stock < Math.max(50, reorderLevel);
    }

    private boolean isExpiringSoon(Drug drug) {
        if (drug.expiry == null || drug.expiry.trim().isEmpty()) {
            return false;
        }

        try {
            java.time.YearMonth expiryMonth =
                    java.time.YearMonth.parse(drug.expiry.trim(), java.time.format.DateTimeFormatter.ofPattern("MM/yyyy"));
            java.time.YearMonth now = java.time.YearMonth.now();
            return !expiryMonth.isBefore(now) && !expiryMonth.isAfter(now.plusMonths(2));
        } catch (Exception exception) {
            return false;
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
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

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }
}
