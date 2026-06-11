package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Drug;

public interface DrugRepository extends JpaRepository<Drug, Long> {

    List<Drug> findAllByOrderByCreatedAtDesc();

    List<Drug> findByNameContainingIgnoreCaseOrGenericNameContainingIgnoreCaseOrDrugCodeContainingIgnoreCase(
            String name,
            String genericName,
            String drugCode
    );
}
