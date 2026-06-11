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
@Table(name = "wards")
public class Ward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, unique = true)
    public String name;

    @Column(nullable = false)
    public Integer totalBeds;

    @Column(nullable = false)
    public Integer occupied;

    public Integer underCleaning;
    public Integer reservedBeds;
    public Integer criticalBeds;

    public String status;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (totalBeds == null) {
            totalBeds = 0;
        }

        if (occupied == null) {
            occupied = 0;
        }

        if (underCleaning == null) {
            underCleaning = 0;
        }

        if (reservedBeds == null) {
            reservedBeds = 0;
        }

        if (criticalBeds == null) {
            criticalBeds = 0;
        }

        if (status == null || status.trim().isEmpty()) {
            status = "Active";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

        if (totalBeds == null) {
            totalBeds = 0;
        }

        if (occupied == null) {
            occupied = 0;
        }

        if (underCleaning == null) {
            underCleaning = 0;
        }

        if (reservedBeds == null) {
            reservedBeds = 0;
        }

        if (criticalBeds == null) {
            criticalBeds = 0;
        }
    }
}
