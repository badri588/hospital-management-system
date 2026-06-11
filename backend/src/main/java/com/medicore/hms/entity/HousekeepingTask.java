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
@Table(name = "housekeeping_tasks")
public class HousekeepingTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public String zone;

    @Column(nullable = false)
    public String staff;

    public String taskType;
    public String taskTitle;
    public String department;
    public String assignedStaffId;
    public String assignedStaffName;
    public String assignedStaffMobile;
    public String workArea;

    @Column(columnDefinition = "TEXT")
    public String notes;

    @Column(nullable = false)
    public String status;

    public Integer progress;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null || status.trim().isEmpty()) {
            status = "Pending";
        }

        progress = calculateProgress(status);
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
        progress = calculateProgress(status);
    }

    private Integer calculateProgress(String value) {
        if ("Cleaned".equalsIgnoreCase(value) || "Completed".equalsIgnoreCase(value)) {
            return 100;
        }

        if ("In Progress".equalsIgnoreCase(value)) {
            return 50;
        }

        return 0;
    }
}
