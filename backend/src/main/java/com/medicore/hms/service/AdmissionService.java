package com.medicore.hms.service;

import java.util.List;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import org.springframework.stereotype.Service;

import com.medicore.hms.dto.AdmissionRequest;
import com.medicore.hms.dto.AdmissionResponse;
import com.medicore.hms.dto.DischargeRequest;
import com.medicore.hms.entity.Admission;
import com.medicore.hms.entity.Patient;
import com.medicore.hms.entity.Ward;
import com.medicore.hms.repository.AdmissionRepository;
import com.medicore.hms.repository.PatientRepository;
import com.medicore.hms.repository.WardRepository;

import jakarta.transaction.Transactional;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final WardRepository wardRepository;

    public AdmissionService(
            AdmissionRepository admissionRepository,
            PatientRepository patientRepository,
            WardRepository wardRepository
    ) {
        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.wardRepository = wardRepository;
    }

    @Transactional
    public AdmissionResponse admitPatient(AdmissionRequest request, String accountKey) {
        validate(request);

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new IllegalArgumentException("Patient not found."));

        patient.setStatus("Admitted");
        patient.setDepartment(clean(request.getDepartment(), "General"));

        patientRepository.save(patient);

        Admission admission = new Admission();
        admission.setPatient(patient);
        admission.setAdmissionType(clean(request.getAdmissionType(), "OP"));
        admission.setDepartment(clean(request.getDepartment(), "General"));
        admission.setWardName(clean(request.getWardName(), "General Ward"));
        admission.setRoomNumber(clean(request.getRoomNumber(), ""));
        admission.setBedNumber(clean(request.getBedNumber(), ""));
        admission.setDoctorName(clean(request.getDoctorName(), ""));
        admission.setDoctorCabin(clean(request.getDoctorCabin(), ""));
        admission.setConsultationType(clean(request.getConsultationType(), "OP"));
        admission.setConsultantFee(clean(request.getConsultantFee(), ""));
        admission.setClinicalCondition(clean(request.getClinicalCondition(), ""));
        admission.setPrescribedMedicines(clean(request.getPrescribedMedicines(), ""));
        admission.setRequiredTests(clean(request.getRequiredTests(), ""));
        admission.setOperationRecommended(clean(request.getOperationRecommended(), ""));
        admission.setOperationType(clean(request.getOperationType(), ""));
        admission.setOperationTheater(clean(request.getOperationTheater(), ""));
        admission.setTransferStatus(clean(request.getTransferStatus(), "Ward"));
        admission.setReason(clean(request.getReason(), ""));
        admission.setInitialDiagnosis(clean(request.getInitialDiagnosis(), ""));
        admission.setStatus("Admitted");
        admission.setAccountKey(cleanAccountKey(patient.getAccountKey(), accountKey));

        Admission savedAdmission = admissionRepository.save(admission);
        incrementWardOccupancy(savedAdmission.getWardName());

        return new AdmissionResponse(savedAdmission);
    }

    public List<AdmissionResponse> getAllAdmissions(String accountKey) {
        return admissionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .map(AdmissionResponse::new)
                .toList();
    }

    public List<AdmissionResponse> getActiveAdmissions(String accountKey) {
        return admissionRepository.findByStatusIgnoreCaseOrderByCreatedAtDesc("Admitted")
                .stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .map(AdmissionResponse::new)
                .toList();
    }

    public java.util.Optional<AdmissionResponse> getActiveAdmissionByPatient(Long patientId, String accountKey) {
        if (patientId == null) {
            return java.util.Optional.empty();
        }

        return admissionRepository.findByPatient_IdAndStatusIgnoreCaseOrderByCreatedAtDesc(patientId, "Admitted")
                .stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .findFirst()
                .map(AdmissionResponse::new);
    }

    public List<AdmissionResponse> getDischargedAdmissions(String accountKey) {
        return admissionRepository.findByStatusIgnoreCaseOrderByCreatedAtDesc("Discharged")
                .stream()
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .map(AdmissionResponse::new)
                .toList();
    }

    @Transactional
    public AdmissionResponse dischargePatient(Long admissionId, DischargeRequest request, String accountKey) {
        Admission admission = admissionRepository.findById(admissionId)
                .filter(item -> matchesAccount(item.getAccountKey(), accountKey))
                .orElseThrow(() -> new IllegalArgumentException("Admission not found."));

        if ("Discharged".equalsIgnoreCase(admission.getStatus())) {
            throw new IllegalArgumentException("Patient is already discharged.");
        }

        String totalAmount = clean(request.getTotalAmount(), "");
        if (isBlank(totalAmount) || !totalAmount.matches("^\\d+(\\.\\d{1,2})?$")) {
            throw new IllegalArgumentException("Please enter a valid total amount.");
        }

        admission.setDischargeReason(clean(request.getDischargeReason(), "Recovered"));
        admission.setDischargeSummary(clean(request.getDischargeSummary(), ""));
        admission.setDischargeNotes(clean(request.getDischargeNotes(), ""));
        admission.setDischargedBy(clean(request.getDischargedBy(), "Hospital Team"));
        admission.setTotalAmount(totalAmount);

        LocalDateTime dischargedAt = LocalDateTime.now();
        admission.setDischargedAt(dischargedAt);
        admission.setStatus("Discharged");

        int stayDays = request.getStayDays() != null && request.getStayDays() > 0
                ? request.getStayDays()
                : Math.max(1, (int) ChronoUnit.DAYS.between(
                        admission.getAdmittedAt() == null ? dischargedAt : admission.getAdmittedAt(),
                        dischargedAt
                ));
        admission.setStayDays(stayDays);

        Patient patient = admission.getPatient();
        if (patient != null) {
            patient.setStatus("Discharged");
            patientRepository.save(patient);
        }

        decrementWardOccupancy(admission.getWardName());

        return new AdmissionResponse(admissionRepository.save(admission));
    }

    private void validate(AdmissionRequest request) {
        if (request.getPatientId() == null || isBlank(request.getConsultantFee())) {
            throw new IllegalArgumentException("Please enter the OP amount fee.");
        }

        if (!isBlank(request.getConsultantFee()) && !request.getConsultantFee().matches("^\\d+(\\.\\d{1,2})?$")) {
            throw new IllegalArgumentException("OP amount fee must be a valid amount.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private String clean(String value, String defaultValue) {
        return value == null || value.trim().isEmpty()
                ? defaultValue
                : value.trim();
    }

    private String cleanAccountKey(String patientAccountKey, String requestAccountKey) {
        String accountKey = !isBlank(requestAccountKey) ? requestAccountKey : patientAccountKey;
        return accountKey == null ? "" : accountKey.trim();
    }

    private boolean matchesAccount(String recordAccountKey, String requestAccountKey) {
        String stored = recordAccountKey == null ? "" : recordAccountKey.trim();
        String requested = requestAccountKey == null ? "" : requestAccountKey.trim();
        if (requested.isEmpty()) {
            return stored.isEmpty();
        }
        return stored.equalsIgnoreCase(requested);
    }

    private void incrementWardOccupancy(String wardName) {
        if (isBlank(wardName)) {
            return;
        }

        wardRepository.findByNameIgnoreCase(wardName.trim())
                .ifPresent(ward -> {
                    int occupied = ward.occupied == null ? 0 : ward.occupied;
                    int totalBeds = ward.totalBeds == null ? 0 : ward.totalBeds;
                    if (occupied < totalBeds) {
                        ward.occupied = occupied + 1;
                        wardRepository.save(ward);
                    }
                });
    }

    private void decrementWardOccupancy(String wardName) {
        if (isBlank(wardName)) {
            return;
        }

        wardRepository.findByNameIgnoreCase(wardName.trim())
                .ifPresent(ward -> {
                    int occupied = ward.occupied == null ? 0 : ward.occupied;
                    if (occupied > 0) {
                        ward.occupied = occupied - 1;
                        wardRepository.save(ward);
                    }
                });
    }

}
