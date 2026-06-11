package com.medicore.hms.entity;

 
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "hospital_settings")
public class HospitalSettings {

    @Id
    public Long id = 1L;

    @Column(nullable = false)
    public String hospitalName;

    public String registrationNumber;
    public String licenseNumber;
    public String gstNumber;

    @Column(nullable = false)
    public String phone;

    public String email;
    public String emergencyPhone;
    public String accountKey;

    @Column(columnDefinition = "TEXT")
    public String address;

    public String city;
    public String state;
    public String pincode;
    public String website;

    public String adminName;
    public String adminDesignation;

    public Boolean notifications;
    public Boolean smsAlerts;
    public Boolean darkMode;

    public Boolean financeMpinEnabled;

    @Column(columnDefinition = "TEXT")
    public String financeMpinHash;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (hospitalName == null || hospitalName.trim().isEmpty()) {
            hospitalName = "MediCore Hospital";
        }

        if (phone == null || phone.trim().isEmpty()) {
            phone = "9876543210";
        }

        if (notifications == null) {
            notifications = true;
        }

        if (smsAlerts == null) {
            smsAlerts = true;
        }

        if (darkMode == null) {
            darkMode = false;
        }

        if (financeMpinEnabled == null) {
            financeMpinEnabled = false;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

        if (notifications == null) {
            notifications = true;
        }

        if (smsAlerts == null) {
            smsAlerts = true;
        }

        if (darkMode == null) {
            darkMode = false;
        }

        if (financeMpinEnabled == null) {
            financeMpinEnabled = false;
        }
    }
}
