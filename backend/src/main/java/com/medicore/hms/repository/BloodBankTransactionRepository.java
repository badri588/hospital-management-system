package com.medicore.hms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.BloodBankTransaction;

public interface BloodBankTransactionRepository extends JpaRepository<BloodBankTransaction, Long> {

    List<BloodBankTransaction> findAllByOrderByCreatedAtDesc();
}
