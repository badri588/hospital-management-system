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
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public Long patientId;

    public String patientName;

    public String purpose;

    public String receipt;

    public Integer amount;

    public String currency;

    public String paymentMode;

    public String incomeSource;

    public String accountKey;

    public String razorpayOrderId;

    public String razorpayPaymentId;

    @Column(columnDefinition = "TEXT")
    public String razorpaySignature;

    public String status;

    public LocalDateTime createdAt;

    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (currency == null || currency.trim().isEmpty()) {
            currency = "INR";
        }

        if (status == null || status.trim().isEmpty()) {
            status = "CREATED";
        }

        if (paymentMode == null || paymentMode.trim().isEmpty()) {
            paymentMode = "Online";
        }

        if (incomeSource == null || incomeSource.trim().isEmpty()) {
            incomeSource = "General Services";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
