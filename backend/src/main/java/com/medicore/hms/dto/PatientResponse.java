package com.medicore.hms.dto;

 
import java.time.LocalDateTime;

import com.medicore.hms.entity.Patient;

public class PatientResponse {

    private Long id;
    private String patientCode;
    private String firstName;
    private String lastName;
    private String name;
    private String gender;
    private String dob;
    private String age;
    private String bloodGroup;
    private String mobile;
    private String email;
    private String address;
    private String emergencyName;
    private String emergencyPhone;
    private String insuranceProvider;
    private String policyNumber;
    private String allergies;
    private String diseases;
    private String medications;
    private String dept;
    private String status;
    private LocalDateTime createdAt;

    public PatientResponse(Patient patient) {
        this.id = patient.getId();
        this.patientCode = patient.getPatientCode();
        this.firstName = patient.getFirstName();
        this.lastName = patient.getLastName();
        this.name = safe(patient.getFirstName()) + " " + safe(patient.getLastName());
        this.gender = patient.getGender();
        this.dob = patient.getDob();
        this.age = patient.getAge();
        this.bloodGroup = patient.getBloodGroup();
        this.mobile = patient.getMobile();
        this.email = patient.getEmail();
        this.address = patient.getAddress();
        this.emergencyName = patient.getEmergencyName();
        this.emergencyPhone = patient.getEmergencyPhone();
        this.insuranceProvider = patient.getInsuranceProvider();
        this.policyNumber = patient.getPolicyNumber();
        this.allergies = patient.getAllergies();
        this.diseases = patient.getDiseases();
        this.medications = patient.getMedications();
        this.dept = patient.getDepartment();
        this.status = patient.getStatus();
        this.createdAt = patient.getCreatedAt();
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }

    public Long getId() {
        return id;
    }

    public String getPatientCode() {
        return patientCode;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }
    
    public String getName() {
        return name;
    }

    public String getGender() {
        return gender;
    }

    public String getDob() {
        return dob;
    }

    public String getAge() {
        return age;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public String getMobile() {
        return mobile;
    }

    public String getEmail() {
        return email;
    }
    
    public String getAddress() {
        return address;
    }

    public String getEmergencyName() {
        return emergencyName;
    }

    public String getEmergencyPhone() {
        return emergencyPhone;
    }

    public String getInsuranceProvider() {
        return insuranceProvider;
    }

    public String getPolicyNumber() {
        return policyNumber;
    }

    public String getAllergies() {
        return allergies;
    }

    public String getDiseases() {
        return diseases;
    }

    public String getMedications() {
        return medications;
    }

    public String getDept() {
        return dept;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
