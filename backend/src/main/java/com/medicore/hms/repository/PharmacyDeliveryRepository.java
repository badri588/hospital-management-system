package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.PharmacyDelivery;

public interface PharmacyDeliveryRepository extends JpaRepository<PharmacyDelivery, Long> {

    List<PharmacyDelivery> findAllByOrderByCreatedAtDesc();

    long countByDeliveryStatusIgnoreCase(String deliveryStatus);
}
