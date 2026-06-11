package com.medicore.hms.repository;

 
import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.HospitalSettings;

public interface HospitalSettingsRepository extends JpaRepository<HospitalSettings, Long> {
}
