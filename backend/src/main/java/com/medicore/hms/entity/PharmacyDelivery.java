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
@Table(name = "pharmacy_deliveries")
public class PharmacyDelivery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(unique = true)
    public String deliveryNo;

    public Long patientId;

    @Column(nullable = false)
    public String patientName;

    public String patientMobile;

    @Column(nullable = false)
    public Long drugId;

    public String drugCode;
    public String medicineName;

    @Column(nullable = false)
    public Integer quantity;

    @Column(precision = 12, scale = 2)
    public BigDecimal unitPrice;

    @Column(precision = 12, scale = 2)
    public BigDecimal totalAmount;

    public String paymentMode;
    public String paymentStatus;
    public String razorpayPaymentId;
    public String deliveryStatus;
    public String accountKey;

    public LocalDateTime deliveredAt;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        deliveredAt = LocalDateTime.now();

        if (paymentMode == null || paymentMode.trim().isEmpty()) {
            paymentMode = "Cash";
        }

        if (paymentStatus == null || paymentStatus.trim().isEmpty()) {
            paymentStatus = "Paid";
        }

        if (deliveryStatus == null || deliveryStatus.trim().isEmpty()) {
            deliveryStatus = "Delivered";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
