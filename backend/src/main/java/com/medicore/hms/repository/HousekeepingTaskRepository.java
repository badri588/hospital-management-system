package com.medicore.hms.repository;

 
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.HousekeepingTask;

public interface HousekeepingTaskRepository extends JpaRepository<HousekeepingTask, Long> {

    List<HousekeepingTask> findAllByOrderByCreatedAtDesc();

    Optional<HousekeepingTask> findByZoneIgnoreCase(String zone);

    long countByStatusIgnoreCase(String status);
}
