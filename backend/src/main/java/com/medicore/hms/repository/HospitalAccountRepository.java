package com.medicore.hms.repository;

 
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.HospitalAccount;

public interface HospitalAccountRepository extends JpaRepository<HospitalAccount, Long> {

    Optional<HospitalAccount> findByEmailIgnoreCase(String email);

    Optional<HospitalAccount> findByPhone(String phone);

    Optional<HospitalAccount> findTopByOrderByCreatedAtDesc();

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByPhone(String phone);
}
