package com.medicore.hms.dto;

public class AdmissionRequest {

    private Long patientId;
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
    private String reason;
    private String initialDiagnosis;

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getAdmissionType() {
        return admissionType;
    }

    public void setAdmissionType(String admissionType) {
        this.admissionType = admissionType;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getWardName() {
        return wardName;
    }

    public void setWardName(String wardName) {
        this.wardName = wardName;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public String getBedNumber() {
        return bedNumber;
    }

    public void setBedNumber(String bedNumber) {
        this.bedNumber = bedNumber;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getDoctorCabin() {
        return doctorCabin;
    }

    public void setDoctorCabin(String doctorCabin) {
        this.doctorCabin = doctorCabin;
    }

    public String getConsultationType() {
        return consultationType;
    }

    public void setConsultationType(String consultationType) {
        this.consultationType = consultationType;
    }

    public String getConsultantFee() {
        return consultantFee;
    }

    public void setConsultantFee(String consultantFee) {
        this.consultantFee = consultantFee;
    }

    public String getClinicalCondition() {
        return clinicalCondition;
    }

    public void setClinicalCondition(String clinicalCondition) {
        this.clinicalCondition = clinicalCondition;
    }

    public String getPrescribedMedicines() {
        return prescribedMedicines;
    }

    public void setPrescribedMedicines(String prescribedMedicines) {
        this.prescribedMedicines = prescribedMedicines;
    }

    public String getRequiredTests() {
        return requiredTests;
    }

    public void setRequiredTests(String requiredTests) {
        this.requiredTests = requiredTests;
    }

    public String getOperationRecommended() {
        return operationRecommended;
    }

    public void setOperationRecommended(String operationRecommended) {
        this.operationRecommended = operationRecommended;
    }

    public String getOperationType() {
        return operationType;
    }

    public void setOperationType(String operationType) {
        this.operationType = operationType;
    }

    public String getOperationTheater() {
        return operationTheater;
    }

    public void setOperationTheater(String operationTheater) {
        this.operationTheater = operationTheater;
    }

    public String getTransferStatus() {
        return transferStatus;
    }

    public void setTransferStatus(String transferStatus) {
        this.transferStatus = transferStatus;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getInitialDiagnosis() {
        return initialDiagnosis;
    }

    public void setInitialDiagnosis(String initialDiagnosis) {
        this.initialDiagnosis = initialDiagnosis;
    }
}
