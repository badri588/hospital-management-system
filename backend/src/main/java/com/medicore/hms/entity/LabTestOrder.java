package com.medicore.hms.entity;

 
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "lab_test_orders")
public class LabTestOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long patientId;

    public String patientName;
    public String patientMobile;

    @Column(nullable = false)
    public String testName;

    public String category;
    public String price;
    public String normalRange;
    public String sampleType;
    public String priority;
    public String status;
    public String orderTime;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null || status.trim().isEmpty()) {
            status = "Pending";
        }

        if (priority == null || priority.trim().isEmpty()) {
            priority = "Routine";
        }

        if (orderTime == null || orderTime.trim().isEmpty()) {
            orderTime = LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm"));
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
