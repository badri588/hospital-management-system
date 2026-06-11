package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.LabReport;

public interface LabReportRepository extends JpaRepository<LabReport, Long> {

    List<LabReport> findAllByOrderByCreatedAtDesc();

    List<LabReport> findByPatientIdOrderByCreatedAtDesc(Long patientId);
}
