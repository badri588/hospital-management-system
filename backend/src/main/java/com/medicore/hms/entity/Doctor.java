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
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public String name;

    @Column(nullable = false)
    public String department;

    @Column(nullable = false)
    public String specialization;

    @Column(nullable = false)
    public String qualification;

    @Column(nullable = false)
    public String experience;

    @Column(nullable = false)
    public String mobile;

    public String email;
    public String accountKey;

    @Column(nullable = false)
    public String consultationFee;

    @Column(nullable = false)
    public String availableDays;

    @Column(nullable = false)
    public String startTime;

    @Column(nullable = false)
    public String endTime;

    @Column(nullable = false)
    public String roomNo;

    public String profileImageUrl;

    public String status;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null || status.trim().isEmpty()) {
            status = "Active";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
