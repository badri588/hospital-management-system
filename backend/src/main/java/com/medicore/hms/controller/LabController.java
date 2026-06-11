package com.medicore.hms.controller;

 
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.LabReport;
import com.medicore.hms.entity.LabTestCatalog;
import com.medicore.hms.entity.LabTestOrder;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.repository.LabReportRepository;
import com.medicore.hms.repository.LabTestCatalogRepository;
import com.medicore.hms.repository.LabTestOrderRepository;
import com.medicore.hms.repository.PatientRepository;

import jakarta.annotation.PostConstruct;

@RestController
@RequestMapping("/api/lab")
public class LabController {

    private final PatientRepository patientRepository;
    private final LabTestCatalogRepository catalogRepository;
    private final LabTestOrderRepository orderRepository;
    private final LabReportRepository reportRepository;

    public LabController(
            PatientRepository patientRepository,
            LabTestCatalogRepository catalogRepository,
            LabTestOrderRepository orderRepository,
            LabReportRepository reportRepository
    ) {
        this.patientRepository = patientRepository;
        this.catalogRepository = catalogRepository;
        this.orderRepository = orderRepository;
        this.reportRepository = reportRepository;
    }

    @PostConstruct
    public void seedCatalog() {
        if (catalogRepository.count() > 0) {
            return;
        }

        createCatalog("CBC", "Blood", "300", "Hb 13-17 g/dL", "Blood");
        createCatalog("Blood Sugar (F)", "Blood", "150", "70-100 mg/dL", "Blood");
        createCatalog("Liver Function Test", "Blood", "700", "Normal liver enzymes", "Blood");
        createCatalog("Kidney Function Test", "Blood", "650", "Normal creatinine/urea", "Blood");
        createCatalog("Urine Routine", "Urine", "200", "Normal", "Urine");
        createCatalog("Thyroid Profile", "Blood", "600", "TSH 0.4-4.0", "Blood");
        createCatalog("Lipid Profile", "Blood", "800", "Normal cholesterol range", "Blood");
        createCatalog("X-Ray", "Radiology", "500", "Radiologist interpretation", "Image");
        createCatalog("MRI", "Radiology", "3500", "Radiologist interpretation", "Image");
        createCatalog("CT Scan", "Radiology", "2500", "Radiologist interpretation", "Image");
        createCatalog("ECG", "Cardiology", "300", "Normal rhythm", "Report");
    }

    private void createCatalog(
            String testName,
            String category,
            String price,
            String normalRange,
            String sampleType
    ) {
        LabTestCatalog item = new LabTestCatalog();
        item.testName = testName;
        item.category = category;
        item.price = price;
        item.normalRange = normalRange;
        item.sampleType = sampleType;
        item.active = true;
        catalogRepository.save(item);
    }

    @GetMapping("/catalog")
    public ResponseEntity<List<LabTestCatalog>> getCatalog() {
        return ResponseEntity.ok(catalogRepository.findByActiveTrueOrderByTestNameAsc());
    }

    @GetMapping("/patients/{identifier}")
    public ResponseEntity<?> getPatientByIdentifier(@PathVariable String identifier) {
        return resolvePatient(identifier)
                .<ResponseEntity<?>>map(patient -> ResponseEntity.ok(toPatientResponse(patient)))
                .orElseGet(() -> badRequest("Patient not found."));
    }

    @PostMapping("/orders")
    public ResponseEntity<?> orderTest(@RequestBody LabOrderRequest request) {
        try {
            if (request.patientId == null) {
                return badRequest("Patient ID is required.");
            }

            if (isBlank(request.testName)) {
                return badRequest("Test name is required.");
            }

            Patient patient = patientRepository.findById(request.patientId)
                    .orElseThrow(() -> new IllegalArgumentException("Patient not found."));

            LabTestOrder order = new LabTestOrder();
            order.patientId = patient.getId();
            order.patientName = fullName(patient);
            order.patientMobile = patient.getMobile();
            order.testName = clean(request.testName);
            order.category = clean(request.category);
            order.price = clean(request.price);
            order.normalRange = clean(request.normalRange);
            order.sampleType = clean(request.sampleType);
            order.priority = isBlank(request.priority) ? "Routine" : clean(request.priority);
            order.status = "Pending";

            return ResponseEntity.status(HttpStatus.CREATED).body(orderRepository.save(order));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while ordering lab test.");
        }
    }

    @GetMapping("/orders")
    public ResponseEntity<List<LabTestOrder>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/orders/patient/{patientId}")
    public ResponseEntity<List<LabTestOrder>> getOrdersByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(orderRepository.findByPatientIdOrderByCreatedAtDesc(patientId));
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> body
    ) {
        return orderRepository.findById(orderId)
                .<ResponseEntity<?>>map(order -> {
                    String status = body.get("status");

                    if (isBlank(status)) {
                        return badRequest("Status is required.");
                    }

                    order.status = status.trim();
                    return ResponseEntity.ok(orderRepository.save(order));
                })
                .orElseGet(() -> badRequest("Lab order not found."));
    }

    @PostMapping("/reports")
    public ResponseEntity<?> createReport(@RequestBody LabReportRequest request) {
        try {
            if (request.labTestOrderId == null) {
                return badRequest("Lab test order ID is required.");
            }

            if (request.patientId == null) {
                return badRequest("Patient ID is required.");
            }

            if (isBlank(request.result)) {
                return badRequest("Result is required.");
            }

            LabTestOrder order = orderRepository.findById(request.labTestOrderId)
                    .orElseThrow(() -> new IllegalArgumentException("Lab test order not found."));

            if (!order.patientId.equals(request.patientId)) {
                return badRequest("Selected test does not belong to this patient.");
            }

            Patient patient = patientRepository.findById(request.patientId)
                    .orElseThrow(() -> new IllegalArgumentException("Patient not found."));

            LabReport report = new LabReport();
            report.labTestOrderId = order.id;
            report.patientId = patient.getId();
            report.patientName = fullName(patient);
            report.patientMobile = patient.getMobile();
            report.doctorName = clean(request.doctorName);
            report.testName = order.testName;
            report.category = order.category;
            report.price = order.price;
            report.normalRange = order.normalRange;
            report.sampleType = order.sampleType;
            report.result = clean(request.result);
            report.resultStatus = isBlank(request.resultStatus) ? "Success" : clean(request.resultStatus);
            report.remarks = clean(request.remarks);
            report.status = "Completed";

            order.status = "Completed";
            orderRepository.save(order);

            return ResponseEntity.status(HttpStatus.CREATED).body(reportRepository.save(report));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception.getMessage());
        } catch (Exception exception) {
            return serverError("Something went wrong while saving lab report.");
        }
    }

    @GetMapping("/reports")
    public ResponseEntity<List<LabReport>> getReports() {
        return ResponseEntity.ok(reportRepository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/reports/patient/{patientId}")
    public ResponseEntity<List<LabReport>> getReportsByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(reportRepository.findByPatientIdOrderByCreatedAtDesc(patientId));
    }

    private Map<String, Object> toPatientResponse(Patient patient) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", patient.getId());
        response.put("patientCode", patient.getPatientCode());
        response.put("name", fullName(patient));
        response.put("mobile", patient.getMobile());
        response.put("age", patient.getAge());
        response.put("gender", patient.getGender());
        response.put("bloodGroup", patient.getBloodGroup());
        response.put("email", patient.getEmail());
        response.put("address", patient.getAddress());
        return response;
    }

    private java.util.Optional<Patient> resolvePatient(String identifier) {
        if (isBlank(identifier)) {
            return java.util.Optional.empty();
        }

        String value = identifier.trim();

        if (value.matches("^\\d+$")) {
            try {
                Long id = Long.valueOf(value);
                java.util.Optional<Patient> byId = patientRepository.findById(id);
                if (byId.isPresent()) {
                    return byId;
                }
            } catch (NumberFormatException ignored) {
                // continue to code lookup
            }
        }

        return patientRepository.findByPatientCodeIgnoreCase(value);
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

    public static class LabOrderRequest {
        public Long patientId;
        public String testName;
        public String category;
        public String price;
        public String normalRange;
        public String sampleType;
        public String priority;
    }

    public static class LabReportRequest {
        public Long labTestOrderId;
        public Long patientId;
        public String doctorName;
        public String result;
        public String resultStatus;
        public String remarks;
    }
}
