package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Admission;

public interface AdmissionRepository extends JpaRepository<Admission, Long> {

    List<Admission> findAllByOrderByCreatedAtDesc();

    List<Admission> findByStatusIgnoreCaseOrderByCreatedAtDesc(String status);

    List<Admission> findByPatient_IdAndStatusIgnoreCaseOrderByCreatedAtDesc(Long patientId, String status);

    long countByStatusIgnoreCase(String status);
}
