package com.medicore.hms.entity;

 
import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "finance_bills")
public class FinanceBill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(unique = true)
    public String billNo;

    public Long patientId;

    @Column(nullable = false)
    public String patient;

    @Column(nullable = false)
    public String services;

    @Column(nullable = false, precision = 12, scale = 2)
    public BigDecimal amount;

    @Column(nullable = false)
    public String mode;

    @Column(nullable = false)
    public String status;

    public String accountKey;

    public String incomeSource;

    public LocalDateTime paidAt;

    public LocalDateTime createdAt;

    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null || status.trim().isEmpty()) {
            status = "Pending";
        }

        if (services == null || services.trim().isEmpty()) {
            services = "General Services";
        }

        if (mode == null || mode.trim().isEmpty()) {
            mode = "Cash";
        }

        if (incomeSource == null || incomeSource.trim().isEmpty()) {
            incomeSource = detectIncomeSource(services);
        }

        if ("Paid".equalsIgnoreCase(status) && paidAt == null) {
            paidAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

        if (incomeSource == null || incomeSource.trim().isEmpty()) {
            incomeSource = detectIncomeSource(services);
        }

        if ("Paid".equalsIgnoreCase(status) && paidAt == null) {
            paidAt = LocalDateTime.now();
        }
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
}
