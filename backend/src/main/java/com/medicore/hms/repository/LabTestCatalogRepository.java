package com.medicore.hms.repository;

 
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.LabTestCatalog;

public interface LabTestCatalogRepository extends JpaRepository<LabTestCatalog, Long> {

    List<LabTestCatalog> findByActiveTrueOrderByTestNameAsc();
}
