package com.medicare.medicareplus.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.medicare.medicareplus.entity.Doctor;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
        Optional<Doctor> findByEmail(String email);

        List<Doctor> findBySpecializationContainingIgnoreCase(String specialization);

        List<Doctor> findByHospitalNameContainingIgnoreCase(String hospitalName);

        List<Doctor> findByIsAvailableTrue();

        List<Doctor> findBySpecializationContainingIgnoreCaseAndCityContainingIgnoreCase(String specialization,
                        String city);

        List<Doctor> findBySpecializationContainingIgnoreCaseAndStateContainingIgnoreCase(String specialization,
                        String state);

        List<Doctor> findByCityContainingIgnoreCaseOrStateContainingIgnoreCaseOrFullAddressContainingIgnoreCase(
                        String city,
                        String state, String fullAddress);

        List<Doctor> findBySpecializationContainingIgnoreCaseAndIsAvailableTrue(String specialization);

        @org.springframework.data.jpa.repository.Query("SELECT DISTINCT d.specialization FROM Doctor d WHERE d.specialization IS NOT NULL")
        List<String> findDistinctSpecializations();

        @org.springframework.data.jpa.repository.Query("SELECT DISTINCT d.city FROM Doctor d WHERE d.city IS NOT NULL")
        List<String> findDistinctCities();

        @org.springframework.data.jpa.repository.Query("SELECT DISTINCT d.state FROM Doctor d WHERE d.state IS NOT NULL")
        List<String> findDistinctStates();
}
