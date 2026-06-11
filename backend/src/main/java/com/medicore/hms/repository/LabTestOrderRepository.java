package com.medicore.hms.repository;
 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.LabTestOrder;

public interface LabTestOrderRepository extends JpaRepository<LabTestOrder, Long> {

    List<LabTestOrder> findAllByOrderByCreatedAtDesc();

    List<LabTestOrder> findByPatientIdOrderByCreatedAtDesc(Long patientId);
}
