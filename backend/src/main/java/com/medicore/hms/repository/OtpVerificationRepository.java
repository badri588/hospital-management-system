package com.medicore.hms.repository;

 
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.OtpVerification;

public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findTopByIdentifierAndPurposeOrderByCreatedAtDesc(
            String identifier,
            String purpose
    );
}