package com.medicore.hms.repository;

 
import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.SecurityStaff;

public interface SecurityStaffRepository extends JpaRepository<SecurityStaff, Long> {
}
