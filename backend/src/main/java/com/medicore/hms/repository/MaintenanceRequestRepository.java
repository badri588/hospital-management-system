package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.MaintenanceRequest;

public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {

    List<MaintenanceRequest> findAllByOrderByCreatedAtDesc();

    long countByStatusIgnoreCase(String status);
}
