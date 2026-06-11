package com.medicore.hms.entity;

 
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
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
@Table(name = "pharmacy_drugs")
public class Drug {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(unique = true)
    public String drugCode;

    @Column(nullable = false)
    public String name;

    @Column(nullable = false)
    public String genericName;

    public String category;
    public String dosageForm;
    public String strength;
    public String unit;

    @Column(precision = 12, scale = 2)
    public BigDecimal purchasePrice;

    @Column(precision = 12, scale = 2)
    public BigDecimal price;

    public String batchNumber;
    public String manufacturerName;
    public String expiry;

    @Column(nullable = false)
    public Integer stock;

    public Integer reorderLevel;
    public String rackLocation;
    public String status;
    public String accountKey;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (stock == null) stock = 0;
        if (reorderLevel == null) reorderLevel = 10;

        status = calculateStatus();
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

        if (stock == null) stock = 0;
        if (reorderLevel == null) reorderLevel = 10;

        status = calculateStatus();
    }

    private String calculateStatus() {
        int threshold = Math.max(50, reorderLevel == null ? 10 : reorderLevel);
        if (stock < threshold) return "Low Stock";
        if (isExpiringSoon()) return "Expiring";
        return "In Stock";
    }

    private boolean isExpiringSoon() {
        try {
            if (expiry == null || expiry.trim().isEmpty()) return false;

            YearMonth expiryMonth =
                    YearMonth.parse(expiry.trim(), DateTimeFormatter.ofPattern("MM/yyyy"));

            YearMonth now = YearMonth.now();

            return !expiryMonth.isBefore(now) && !expiryMonth.isAfter(now.plusMonths(2));
        } catch (Exception e) {
            return false;
        }
    }
}
