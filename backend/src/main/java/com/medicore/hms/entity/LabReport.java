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
@Table(name = "lab_reports")
public class LabReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long labTestOrderId;

    @Column(nullable = false)
    public Long patientId;

    public String patientName;
    public String patientMobile;
    public String doctorName;
    public String testName;
    public String category;
    public String price;
    public String normalRange;
    public String sampleType;

    @Column(columnDefinition = "TEXT")
    public String result;

    public String resultStatus;

    @Column(columnDefinition = "TEXT")
    public String remarks;

    public String status;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null || status.trim().isEmpty()) {
            status = "Completed";
        }

        if (resultStatus == null || resultStatus.trim().isEmpty()) {
            resultStatus = "Success";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
