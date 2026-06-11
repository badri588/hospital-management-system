package com.medicore.hms.controller;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.dto.DashboardStatsResponse;
import com.medicore.hms.entity.Admission;
import com.medicore.hms.entity.Doctor;
import com.medicore.hms.entity.FinanceBill;
import com.medicore.hms.entity.OperationTheaterCase;
import com.medicore.hms.entity.Ward;
import com.medicore.hms.repository.AdmissionRepository;
import com.medicore.hms.repository.DoctorRepository;
import com.medicore.hms.repository.FinanceBillRepository;
import com.medicore.hms.repository.PatientRepository;
import com.medicore.hms.repository.OperationTheaterRepository;
import com.medicore.hms.repository.WardRepository;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final PatientRepository patientRepository;
    private final AdmissionRepository admissionRepository;
    private final DoctorRepository doctorRepository;
    private final FinanceBillRepository financeBillRepository;
    private final WardRepository wardRepository;
    private final OperationTheaterRepository operationTheaterRepository;

    public DashboardController(
            PatientRepository patientRepository,
            AdmissionRepository admissionRepository,
            DoctorRepository doctorRepository,
            FinanceBillRepository financeBillRepository
            ,
            WardRepository wardRepository,
            OperationTheaterRepository operationTheaterRepository
    ) {
        this.patientRepository = patientRepository;
        this.admissionRepository = admissionRepository;
        this.doctorRepository = doctorRepository;
        this.financeBillRepository = financeBillRepository;
        this.wardRepository = wardRepository;
        this.operationTheaterRepository = operationTheaterRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats(
            @RequestHeader(value = "X-Hospital-Account", required = false) String accountKey) {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.plusDays(1).atStartOfDay().minusSeconds(1);

        long totalPatients = patientRepository.findAll().stream()
                .filter(patient -> matchesAccount(patient.getAccountKey(), accountKey))
                .count();

        long todayPatients = patientRepository.findAll().stream()
                .filter(patient -> matchesAccount(patient.getAccountKey(), accountKey))
                .filter(patient -> patient.getCreatedAt() != null
                        && !patient.getCreatedAt().isBefore(startOfDay)
                        && !patient.getCreatedAt().isAfter(endOfDay))
                .count();

        List<Admission> admissions = admissionRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(admission -> matchesAccount(admission.getAccountKey(), accountKey))
                .toList();

        Map<Long, Admission> latestAdmissions = admissions.stream()
                .filter(admission -> admission.getPatient() != null && admission.getPatient().getId() != null)
                .collect(java.util.stream.Collectors.toMap(
                        admission -> admission.getPatient().getId(),
                        admission -> admission,
                        (current, ignored) -> current,
                        java.util.LinkedHashMap::new));

        long admittedPatients = latestAdmissions.values().stream()
                .filter(admission -> isStatus(admission.getStatus(), "Admitted"))
                .count();

        long wardPatients = latestAdmissions.values().stream()
                .filter(admission -> isStatus(admission.getStatus(), "Admitted"))
                .filter(admission -> !isBlank(admission.getWardName()))
                .count();

        long operationPatients = operationTheaterRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(item -> matchesAccount(item.accountKey, accountKey))
                .filter(item -> isActiveOperationStatus(item.status))
                .filter(item -> item.patientId != null)
                .count();

        long dischargedPatients = latestAdmissions.values().stream()
                .filter(admission -> isStatus(admission.getStatus(), "Discharged"))
                .count();

        List<Doctor> doctors = doctorRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(doctor -> matchesAccount(doctor.accountKey, accountKey))
                .toList();

        long totalDoctors = doctors.size();
        long presentDoctors = doctors.stream()
                .filter(this::isDoctorOnDuty)
                .count();
        long absentDoctors = totalDoctors - presentDoctors;

        List<FinanceBill> bills = financeBillRepository.findAll().stream()
                .filter(bill -> matchesAccount(bill.accountKey, accountKey))
                .toList();
        BigDecimal todayRevenue = bills.stream()
                .filter(this::isPaidBill)
                .filter(bill -> bill.paidAt != null && bill.paidAt.toLocalDate().equals(today))
                .map(bill -> safeAmount(bill.amount))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Ward> wards = wardRepository.findAll();
        long totalBeds = wards.stream().mapToLong(ward -> ward.totalBeds == null ? 0 : ward.totalBeds).sum();
        long bedsOccupied = wards.stream()
                .mapToLong(ward -> liveOccupiedForWard(ward.name, accountKey))
                .sum();

        DashboardStatsResponse response = new DashboardStatsResponse(
                totalPatients,
                todayPatients,
                admittedPatients,
                wardPatients,
                operationPatients,
                dischargedPatients,
                presentDoctors,
                presentDoctors,
                absentDoctors,
                totalDoctors,
                bedsOccupied,
                totalBeds,
                formatRupees(todayRevenue)
        );

        return ResponseEntity.ok(response);
    }

    private String cleanAccountKey(String accountKey) {
        return accountKey == null ? "" : accountKey.trim();
    }

    private long liveOccupiedForWard(String wardName, String accountKey) {
        String normalizedWard = normalizeWardName(wardName);
        if (normalizedWard.isEmpty()) {
            return 0;
        }

        return admissionRepository.findByStatusIgnoreCaseOrderByCreatedAtDesc("Admitted").stream()
                .filter(admission -> matchesAccount(admission.getAccountKey(), accountKey))
                .filter(admission -> normalizedWard.equals(normalizeWardName(admission.getWardName())))
                .count();
    }

    private String normalizeWardName(String wardName) {
        return wardName == null ? "" : wardName.trim().toLowerCase(Locale.ENGLISH);
    }

    private boolean matchesAccount(String recordAccountKey, String requestAccountKey) {
        String stored = cleanAccountKey(recordAccountKey);
        String requested = cleanAccountKey(requestAccountKey);
        if (requested.isEmpty()) {
            return stored.isEmpty();
        }
        return requested.equalsIgnoreCase(stored);
    }

    private boolean isAbsentStatus(String status) {
        if (status == null) {
            return false;
        }

        String normalized = status.trim().toLowerCase(Locale.ENGLISH);
        return normalized.contains("absent")
                || normalized.contains("off duty")
                || normalized.contains("off-duty")
                || normalized.contains("leave")
                || normalized.contains("inactive");
    }

    private boolean isDoctorOnDuty(Doctor doctor) {
        if (doctor == null) {
            return false;
        }

        if (isAbsentStatus(doctor.status)) {
            return false;
        }

        if (!isTodayAllowed(doctor.availableDays)) {
            return false;
        }

        return isWithinDutyWindow(doctor.startTime, doctor.endTime);
    }

    private boolean isTodayAllowed(String availableDays) {
        if (availableDays == null || availableDays.trim().isEmpty()) {
            return true;
        }

        String today = switch (LocalDate.now().getDayOfWeek()) {
            case MONDAY -> "mon";
            case TUESDAY -> "tue";
            case WEDNESDAY -> "wed";
            case THURSDAY -> "thu";
            case FRIDAY -> "fri";
            case SATURDAY -> "sat";
            case SUNDAY -> "sun";
        };

        return availableDays.toLowerCase(Locale.ENGLISH).contains(today);
    }

    private boolean isWithinDutyWindow(String startTime, String endTime) {
        DutyTime start = parseDutyTime(startTime);
        DutyTime end = parseDutyTime(endTime);
        if (start == null || end == null) {
            return false;
        }

        int currentMinutes = LocalDateTime.now().getHour() * 60 + LocalDateTime.now().getMinute();
        int startMinutes = start.hours * 60 + start.minutes;
        int endMinutes = end.hours * 60 + end.minutes;

        if (startMinutes == endMinutes) {
            return true;
        }

        if (endMinutes < startMinutes) {
            return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
        }

        return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }

    private DutyTime parseDutyTime(String value) {
        if (value == null) {
            return null;
        }

        java.util.regex.Matcher matcher = java.util.regex.Pattern
                .compile("^(\\d{1,2})(?::(\\d{2}))?\\s*(AM|PM)?$")
                .matcher(value.trim().toUpperCase(Locale.ENGLISH));

        if (!matcher.matches()) {
            return null;
        }

        int hours = Integer.parseInt(matcher.group(1));
        int minutes = matcher.group(2) == null ? 0 : Integer.parseInt(matcher.group(2));
        String suffix = matcher.group(3);

        if ("AM".equals(suffix)) {
            if (hours == 12) {
                hours = 0;
            }
        } else if ("PM".equals(suffix) && hours != 12) {
            hours += 12;
        }

        if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
            return null;
        }

        return new DutyTime(hours, minutes);
    }

    private static final class DutyTime {
        private final int hours;
        private final int minutes;

        private DutyTime(int hours, int minutes) {
            this.hours = hours;
            this.minutes = minutes;
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private boolean isStatus(String status, String expected) {
        if (status == null || expected == null) {
            return false;
        }
        return status.trim().equalsIgnoreCase(expected.trim());
    }

    private boolean isActiveOperationStatus(String status) {
        if (status == null) {
            return false;
        }

        String normalized = status.trim().toLowerCase(Locale.ENGLISH);
        return normalized.contains("scheduled")
                || normalized.contains("in progress")
                || normalized.contains("started")
                || normalized.contains("ongoing");
    }

    private boolean isPaidBill(FinanceBill bill) {
        return bill != null && "Paid".equalsIgnoreCase(bill.status);
    }

    private BigDecimal safeAmount(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private String formatRupees(BigDecimal amount) {
        BigDecimal safe = safeAmount(amount);

        if (safe.compareTo(BigDecimal.valueOf(100000)) >= 0) {
            return "\u20B9" + safe.divide(BigDecimal.valueOf(100000), 1, RoundingMode.HALF_UP) + "L";
        }

        if (safe.compareTo(BigDecimal.valueOf(1000)) >= 0) {
            return "\u20B9" + safe.divide(BigDecimal.valueOf(1000), 1, RoundingMode.HALF_UP) + "K";
        }

        return "\u20B9" + safe.setScale(0, RoundingMode.HALF_UP);
    }
}
