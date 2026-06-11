package com.medicore.hms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.medicore.hms.entity.Appointment;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findAllByOrderByCreatedAtDesc();

    List<Appointment> findAllByDoctorNameIgnoreCaseOrderByCreatedAtDesc(String doctorName);
}
