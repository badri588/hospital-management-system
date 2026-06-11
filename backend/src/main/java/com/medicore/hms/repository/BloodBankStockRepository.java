package com.medicore.hms.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.BloodBankStock;

public interface BloodBankStockRepository extends JpaRepository<BloodBankStock, Long> {

    Optional<BloodBankStock> findByBloodGroupIgnoreCase(String bloodGroup);
}
