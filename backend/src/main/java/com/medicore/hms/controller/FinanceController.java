package com.medicore.hms.controller;

 
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.time.temporal.TemporalAdjusters;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.FinanceBillRequest;
import com.medicore.hms.entity.FinanceBill;
import com.medicore.hms.repository.FinanceBillRepository;

import jakarta.transaction.Transactional;

@RestController
@RequestMapping("/api/finance")
public class FinanceController {

    private final FinanceBillRepository billRepository;

    public FinanceController(FinanceBillRepository billRepository) {
        this.billRepository = billRepository;
    }

    /* ================= BILLS ================= */

    @PostMapping("/bills")
    @Transactional
    public ResponseEntity<?> createBill(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestBody FinanceBillRequest request) {
        try {
            String error = validateBill(request);

            if (error != null) {
                return badRequest(error);
            }

            FinanceBill bill = new FinanceBill();
            bill.patientId = request.patientId;
            bill.patient = request.patient.trim();
            bill.services = isBlank(request.services) ? "General Services" : request.services.trim();
            bill.amount = request.amount;
            bill.mode = isBlank(request.mode) ? "Cash" : request.mode.trim();
            bill.status = isBlank(request.status) ? "Pending" : request.status.trim();
            bill.accountKey = cleanAccountKey(accountKey);
            bill.incomeSource = isBlank(request.incomeSource)
                    ? detectIncomeSource(bill.services)
                    : request.incomeSource.trim();

            FinanceBill saved = billRepository.save(bill);

            saved.billNo = "B-" + String.format("%05d", saved.id);
            saved = billRepository.save(saved);

            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception exception) {
            return serverError("Something went wrong while creating bill.");
        }
    }

    @GetMapping("/bills")
    public ResponseEntity<List<FinanceBill>> getBills(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo) {
        return ResponseEntity.ok(
                filterBillsByPeriod(filterBillsByAccount(billRepository.findAllByOrderByCreatedAtDesc(), accountKey), period, dateFrom, dateTo));
    }

    @GetMapping("/bills/{billNo}")
    public ResponseEntity<?> getBillByBillNo(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String billNo) {
        return billRepository.findByBillNo(billNo)
                .filter(bill -> matchesAccount(bill.accountKey, accountKey))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> badRequest("Bill not found."));
    }

    @PutMapping("/bills/{billNo}/paid")
    public ResponseEntity<?> markPaid(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String billNo) {
        return billRepository.findByBillNo(billNo)
                .filter(bill -> matchesAccount(bill.accountKey, accountKey))
                .<ResponseEntity<?>>map(bill -> {
                    bill.status = "Paid";
                    bill.paidAt = java.time.LocalDateTime.now();
                    return ResponseEntity.ok(billRepository.save(bill));
                })
                .orElseGet(() -> badRequest("Bill not found."));
    }

    @PutMapping("/bills/{billNo}/status")
    public ResponseEntity<?> updateBillStatus(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String billNo,
            @RequestBody Map<String, String> body
    ) {
        String status = body.get("status");

        if (isBlank(status)) {
            return badRequest("Status is required.");
        }

        return billRepository.findByBillNo(billNo)
                .filter(bill -> matchesAccount(bill.accountKey, accountKey))
                .<ResponseEntity<?>>map(bill -> {
                    bill.status = status.trim();

                    if ("Paid".equalsIgnoreCase(status)) {
                        bill.paidAt = java.time.LocalDateTime.now();
                    }

                    return ResponseEntity.ok(billRepository.save(bill));
                })
                .orElseGet(() -> badRequest("Bill not found."));
    }

    @DeleteMapping("/bills/{billNo}")
    public ResponseEntity<?> deleteBill(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @PathVariable String billNo) {
        Optional<FinanceBill> optionalBill = billRepository.findByBillNo(billNo);

        if (optionalBill.isEmpty() || !matchesAccount(optionalBill.get().accountKey, accountKey)) {
            return badRequest("Bill not found.");
        }

        billRepository.delete(optionalBill.get());

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Bill deleted successfully.");
        return ResponseEntity.ok(response);
    }

    /* ================= DASHBOARD STATS ================= */

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo) {
        List<FinanceBill> bills = filterBillsByPeriod(
                filterBillsByAccount(billRepository.findAll(), accountKey),
                period,
                dateFrom,
                dateTo);

        LocalDate today = LocalDate.now();
        int currentMonth = today.getMonthValue();
        int currentYear = today.getYear();

        BigDecimal todayRevenue = bills.stream()
                .filter(this::isPaid)
                .filter(bill -> bill.paidAt != null && bill.paidAt.toLocalDate().equals(today))
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal monthlyRevenue = bills.stream()
                .filter(this::isPaid)
                .filter(bill ->
                        bill.paidAt != null &&
                        bill.paidAt.getMonthValue() == currentMonth &&
                        bill.paidAt.getYear() == currentYear
                )
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal todayCash = bills.stream()
                .filter(this::isPaid)
                .filter(bill -> bill.paidAt != null && bill.paidAt.toLocalDate().equals(today))
                .filter(bill -> "Cash".equalsIgnoreCase(bill.mode))
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<FinanceBill> pendingBills = bills.stream()
                .filter(bill -> "Pending".equalsIgnoreCase(bill.status))
                .toList();

        BigDecimal pendingAmount = pendingBills.stream()
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<FinanceBill> insurancePending = bills.stream()
                .filter(bill -> "Insurance".equalsIgnoreCase(bill.mode))
                .filter(bill -> !"Paid".equalsIgnoreCase(bill.status))
                .toList();

        BigDecimal insuranceAmount = insurancePending.stream()
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("todayRevenue", todayRevenue);
        response.put("todayRevenueDisplay", formatRupees(todayRevenue));
        response.put("monthlyRevenue", monthlyRevenue);
        response.put("monthlyRevenueDisplay", formatRupees(monthlyRevenue));
        response.put("todayCash", todayCash);
        response.put("todayCashDisplay", formatRupees(todayCash));
        response.put("pendingBillsAmount", pendingAmount);
        response.put("pendingBillsDisplay", formatRupees(pendingAmount));
        response.put("pendingBillsCount", pendingBills.size());
        response.put("insuranceClaimsAmount", insuranceAmount);
        response.put("insuranceClaimsDisplay", formatRupees(insuranceAmount));
        response.put("insuranceClaimsCount", insurancePending.size());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/report")
    public ResponseEntity<Map<String, Object>> getReport(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo) {
        List<FinanceBill> bills = filterBillsByPeriod(
                filterBillsByAccount(billRepository.findAllByOrderByCreatedAtDesc(), accountKey),
                period,
                dateFrom,
                dateTo);

        BigDecimal total = bills.stream()
                .filter(this::isPaid)
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal cash = bills.stream()
                .filter(this::isPaid)
                .filter(bill -> "Cash".equalsIgnoreCase(bill.mode))
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("period", normalizePeriod(period));
        response.put("title", reportTitle(period));
        response.put("count", bills.size());
        response.put("totalAmount", total);
        response.put("totalAmountDisplay", formatRupees(total));
        response.put("cashAmount", cash);
        response.put("cashAmountDisplay", formatRupees(cash));
        response.put("bills", bills);

        return ResponseEntity.ok(response);
    }

    /* ================= REVENUE TREND ================= */

    @GetMapping("/revenue-trend")
    public ResponseEntity<List<Map<String, Object>>> getRevenueTrend(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        List<FinanceBill> bills = filterBillsByAccount(billRepository.findAll(), accountKey);

        LocalDate now = LocalDate.now();
        List<Map<String, Object>> response = new ArrayList<>();

        for (int i = 5; i >= 0; i--) {
            LocalDate monthDate = now.minusMonths(i);
            int month = monthDate.getMonthValue();
            int year = monthDate.getYear();

            BigDecimal monthRevenue = bills.stream()
                    .filter(this::isPaid)
                    .filter(bill ->
                            bill.paidAt != null &&
                            bill.paidAt.getMonthValue() == month &&
                            bill.paidAt.getYear() == year
                    )
                    .map(bill -> safeAmount(bill.amount))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal valueInLakhs = monthRevenue
                    .divide(BigDecimal.valueOf(100000), 2, RoundingMode.HALF_UP);

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("month", monthDate.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            item.put("value", valueInLakhs);
            item.put("amount", monthRevenue);
            item.put("amountDisplay", formatRupees(monthRevenue));

            response.add(item);
        }

        return ResponseEntity.ok(response);
    }

    /* ================= INCOME SOURCES ================= */

    @GetMapping("/income-sources")
    public ResponseEntity<List<Map<String, Object>>> getIncomeSources(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        List<FinanceBill> paidBills = filterBillsByAccount(billRepository.findAll(), accountKey)
                .stream()
                .filter(this::isPaid)
                .toList();

        BigDecimal total = paidBills.stream()
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> sourceTotals = new LinkedHashMap<>();

        for (FinanceBill bill : paidBills) {
            String label = isBlank(bill.incomeSource)
                    ? detectIncomeSource(bill.services)
                    : bill.incomeSource;

            sourceTotals.put(
                    label,
                    sourceTotals.getOrDefault(label, BigDecimal.ZERO).add(safeAmount(bill.amount))
            );
        }

        List<Map<String, Object>> response = new ArrayList<>();

        for (Map.Entry<String, BigDecimal> entry : sourceTotals.entrySet()) {
            BigDecimal pct = total.compareTo(BigDecimal.ZERO) == 0
                    ? BigDecimal.ZERO
                    : entry.getValue()
                            .multiply(BigDecimal.valueOf(100))
                            .divide(total, 0, RoundingMode.HALF_UP);

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("label", entry.getKey());
            item.put("amount", entry.getValue());
            item.put("amountDisplay", formatRupees(entry.getValue()));
            item.put("pct", pct);

            response.add(item);
        }

        response.sort((a, b) -> {
            BigDecimal first = new BigDecimal(String.valueOf(a.get("amount")));
            BigDecimal second = new BigDecimal(String.valueOf(b.get("amount")));
            return second.compareTo(first);
        });

        return ResponseEntity.ok(response);
    }

    /* ================= HELPERS ================= */

    private String validateBill(FinanceBillRequest request) {
        if (request == null) {
            return "Bill data is required.";
        }

        if (isBlank(request.patient)) {
            return "Patient is required.";
        }

        if (request.amount == null || request.amount.compareTo(BigDecimal.ZERO) <= 0) {
            return "Valid amount is required.";
        }

        return null;
    }

    private boolean isPaid(FinanceBill bill) {
        return bill != null && "Paid".equalsIgnoreCase(bill.status);
    }

    private List<FinanceBill> filterBillsByPeriod(
            List<FinanceBill> bills,
            String period,
            String dateFrom,
            String dateTo) {
        LocalDate startDate = parseDate(dateFrom);
        LocalDate endDate = parseDate(dateTo);

        if (startDate == null || endDate == null) {
            String normalized = normalizePeriod(period);

            if (normalized != null) {
                startDate = getPeriodStart(normalized);
                endDate = LocalDate.now();
            }
        }

        if (startDate == null && endDate == null) {
            return bills;
        }

        if (startDate == null) {
            startDate = endDate;
        }

        if (endDate == null) {
            endDate = startDate;
        }

        if (endDate.isBefore(startDate)) {
            LocalDate temp = startDate;
            startDate = endDate;
            endDate = temp;
        }

        final LocalDate resolvedStartDate = startDate;
        final LocalDate resolvedEndDate = endDate;

        return bills.stream()
                .filter(bill -> {
                    LocalDateTime effectiveDate = bill != null
                            ? (bill.paidAt != null ? bill.paidAt : bill.createdAt)
                            : null;

                    if (effectiveDate == null) {
                        return false;
                    }

                    LocalDate billDate = effectiveDate.toLocalDate();
                    return !billDate.isBefore(resolvedStartDate) && !billDate.isAfter(resolvedEndDate);
                })
                .toList();
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        try {
            return LocalDate.parse(value.trim());
        } catch (DateTimeParseException exception) {
            return null;
        }
    }

    private String normalizePeriod(String period) {
        if (period == null || period.trim().isEmpty()) {
            return null;
        }

        String normalized = period.trim().toLowerCase();

        if ("day".equals(normalized) || "week".equals(normalized) || "month".equals(normalized)) {
            return normalized;
        }

        return null;
    }

    private LocalDate getPeriodStart(String period) {
        LocalDate today = LocalDate.now();

        if ("day".equals(period)) {
            return today;
        }

        if ("week".equals(period)) {
            return today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        }

        return today.withDayOfMonth(1);
    }

    private String reportTitle(String period) {
        String normalized = normalizePeriod(period);

        if ("day".equals(normalized)) {
            return "Today's Payments";
        }

        if ("week".equals(normalized)) {
            return "This Week's Payments";
        }

        if ("month".equals(normalized)) {
            return "This Month's Payments";
        }

        return "All Payments";
    }

    private BigDecimal safeAmount(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private List<FinanceBill> filterBillsByAccount(List<FinanceBill> bills, String accountKey) {
        return bills.stream()
                .filter(bill -> matchesAccount(bill.accountKey, accountKey))
                .toList();
    }

    private String formatRupees(BigDecimal amount) {
        BigDecimal safe = safeAmount(amount);

        if (safe.compareTo(BigDecimal.valueOf(100000)) >= 0) {
            return "₹" + safe.divide(BigDecimal.valueOf(100000), 1, RoundingMode.HALF_UP) + "L";
        }

        if (safe.compareTo(BigDecimal.valueOf(1000)) >= 0) {
            return "₹" + safe.divide(BigDecimal.valueOf(1000), 1, RoundingMode.HALF_UP) + "K";
        }

        return "₹" + safe.setScale(0, RoundingMode.HALF_UP);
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

    private String detectIncomeSource(String value) {
        if (value == null) {
            return "General Services";
        }

        String text = value.toLowerCase();

        if (text.contains("ipd") || text.contains("inpatient") || text.contains("admission") || text.contains("bed") || text.contains("ward")) {
            return "IPD / Inpatient";
        }

        if (text.contains("op amount") || text.contains("op fee") || text.contains("op payment")) {
            return "OP Amount";
        }

        if (text.contains("opd") || text.contains("consult") || text.contains("doctor")) {
            return "OPD Consultation";
        }

        if (text.contains("pharmacy") || text.contains("medicine") || text.contains("drug")) {
            return "Pharmacy";
        }

        if (text.contains("lab") || text.contains("diagnostic") || text.contains("test") || text.contains("blood") || text.contains("scan")) {
            return "Lab / Diagnostics";
        }

        if (text.contains("surgery") || text.contains("operation") || text.contains("ot")) {
            return "Surgery";
        }

        return "General Services";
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
