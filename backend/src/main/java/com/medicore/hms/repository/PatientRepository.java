package com.medicore.hms.repository;

 
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Patient;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    List<Patient> findTop4ByOrderByCreatedAtDesc();

    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    java.util.Optional<Patient> findByPatientCode(String patientCode);

    java.util.Optional<Patient> findByPatientCodeIgnoreCase(String patientCode);
}
