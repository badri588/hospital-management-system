package com.medicore.hms.repository;

 
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

    List<Payment> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    List<Payment> findAllByOrderByCreatedAtDesc();
}
