package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.WardTransfer;

public interface WardTransferRepository extends JpaRepository<WardTransfer, Long> {

    List<WardTransfer> findAllByOrderByCreatedAtDesc();

    List<WardTransfer> findByPatientIdOrderByCreatedAtDesc(Long patientId);
}
