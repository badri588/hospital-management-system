package com.medicore.hms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.OperationTheaterCase;

public interface OperationTheaterRepository extends JpaRepository<OperationTheaterCase, Long> {

    List<OperationTheaterCase> findAllByOrderByCreatedAtDesc();
}
