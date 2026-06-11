package com.medicore.hms.repository;

 
import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Nurse;

public interface NurseRepository extends JpaRepository<Nurse, Long> {
}
