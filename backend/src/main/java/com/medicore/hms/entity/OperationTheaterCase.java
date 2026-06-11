package com.medicore.hms.entity;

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
@Table(name = "operation_theater_cases")
public class OperationTheaterCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public Long patientId;
    public String patientName;
    public String patientAge;
    public String disease;
    public String surgeonName;
    public String operationName;
    public String operationCategory;
    public String department;
    public String theaterName;
    public String status;
    public String priority;
    public String paymentType;
    public String insuranceProvider;
    public String insuranceScheme;
    public String insurancePolicyNumber;
    public String insuranceClaimNumber;
    public String cashAmount;
    public String insuranceAmount;
    public String accountKey;

    @Column(columnDefinition = "TEXT")
    public String notes;

    public LocalDateTime scheduledAt;
    public LocalDateTime startedAt;
    public LocalDateTime completedAt;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null || status.trim().isEmpty()) {
            status = "Scheduled";
        }

        if (priority == null || priority.trim().isEmpty()) {
            priority = "Routine";
        }

        if (operationCategory == null || operationCategory.trim().isEmpty()) {
            operationCategory = "Major Surgery";
        }

        if (paymentType == null || paymentType.trim().isEmpty()) {
            paymentType = "Cash";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
