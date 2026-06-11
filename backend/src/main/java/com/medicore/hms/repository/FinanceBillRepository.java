package com.medicore.hms.repository;

 
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.FinanceBill;

public interface FinanceBillRepository extends JpaRepository<FinanceBill, Long> {

    List<FinanceBill> findAllByOrderByCreatedAtDesc();

    Optional<FinanceBill> findByBillNo(String billNo);
}
