package com.medicore.hms.repository;

 
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Ward;

public interface WardRepository extends JpaRepository<Ward, Long> {

    List<Ward> findAllByOrderByNameAsc();

    Optional<Ward> findByNameIgnoreCase(String name);
}
