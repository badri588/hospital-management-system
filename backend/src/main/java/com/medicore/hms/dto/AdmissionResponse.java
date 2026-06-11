package com.medicore.hms.dto;

 
import java.time.LocalDateTime;

import com.medicore.hms.entity.Admission;

public class AdmissionResponse {

    private Long id;
    private Long patientId;
    private String patientName;
    private String admissionType;
    private String department;
    private String wardName;
    private String roomNumber;
    private String bedNumber;
    private String doctorName;
    private String doctorCabin;
    private String consultationType;
    private String consultantFee;
    private String clinicalCondition;
    private String prescribedMedicines;
    private String requiredTests;
    private String operationRecommended;
    private String operationType;
    private String operationTheater;
    private String transferStatus;
    private String dischargeReason;
    private String dischargeSummary;
    private String dischargeNotes;
    private String dischargedBy;
    private String totalAmount;
    private Integer stayDays;
    private String accountKey;
    private String reason;
    private String initialDiagnosis;
    private String status;
    private LocalDateTime admittedAt;
    private LocalDateTime dischargedAt;
    private LocalDateTime createdAt;

    public AdmissionResponse(Admission admission) {
        this.id = admission.getId();
        this.patientId = admission.getPatient().getId();
        this.patientName =
                admission.getPatient().getFirstName() + " " + admission.getPatient().getLastName();
        this.admissionType = admission.getAdmissionType();
        this.department = admission.getDepartment();
        this.wardName = admission.getWardName();
        this.roomNumber = admission.getRoomNumber();
        this.bedNumber = admission.getBedNumber();
        this.doctorName = admission.getDoctorName();
        this.doctorCabin = admission.getDoctorCabin();
        this.consultationType = admission.getConsultationType();
        this.consultantFee = admission.getConsultantFee();
        this.clinicalCondition = admission.getClinicalCondition();
        this.prescribedMedicines = admission.getPrescribedMedicines();
        this.requiredTests = admission.getRequiredTests();
        this.operationRecommended = admission.getOperationRecommended();
        this.operationType = admission.getOperationType();
        this.operationTheater = admission.getOperationTheater();
        this.transferStatus = admission.getTransferStatus();
        this.dischargeReason = admission.getDischargeReason();
        this.dischargeSummary = admission.getDischargeSummary();
        this.dischargeNotes = admission.getDischargeNotes();
        this.dischargedBy = admission.getDischargedBy();
        this.totalAmount = admission.getTotalAmount();
        this.stayDays = admission.getStayDays();
        this.accountKey = admission.getAccountKey();
        this.reason = admission.getReason();
        this.initialDiagnosis = admission.getInitialDiagnosis();
        this.status = admission.getStatus();
        this.admittedAt = admission.getAdmittedAt();
        this.dischargedAt = admission.getDischargedAt();
        this.createdAt = admission.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getPatientId() {
        return patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public String getAdmissionType() {
        return admissionType;
    }

    public String getDepartment() {
        return department;
    }

    public String getWardName() {
        return wardName;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public String getBedNumber() {
        return bedNumber;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public String getDoctorCabin() {
        return doctorCabin;
    }

    public String getConsultationType() {
        return consultationType;
    }

    public String getConsultantFee() {
        return consultantFee;
    }

    public String getClinicalCondition() {
        return clinicalCondition;
    }

    public String getPrescribedMedicines() {
        return prescribedMedicines;
    }

    public String getRequiredTests() {
        return requiredTests;
    }

    public String getOperationRecommended() {
        return operationRecommended;
    }

    public String getOperationType() {
        return operationType;
    }

    public String getOperationTheater() {
        return operationTheater;
    }

    public String getTransferStatus() {
        return transferStatus;
    }

    public String getDischargeReason() {
        return dischargeReason;
    }

    public String getDischargeSummary() {
        return dischargeSummary;
    }

    public String getDischargeNotes() {
        return dischargeNotes;
    }

    public String getDischargedBy() {
        return dischargedBy;
    }

    public String getTotalAmount() {
        return totalAmount;
    }

    public Integer getStayDays() {
        return stayDays;
    }

    public String getAccountKey() {
        return accountKey;
    }

    public String getReason() {
        return reason;
    }

    public String getInitialDiagnosis() {
        return initialDiagnosis;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getAdmittedAt() {
        return admittedAt;
    }

    public LocalDateTime getDischargedAt() {
        return dischargedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
