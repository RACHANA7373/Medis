package com.medicare.medicareplus.service;

import com.medicare.medicareplus.entity.Doctor;
import com.medicare.medicareplus.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
    }

    public List<Doctor> searchDoctors(String keyword) {
        // Simple search example
        return doctorRepository.findBySpecializationContainingIgnoreCase(keyword);
    }

    public List<Doctor> searchDoctorsAdvanced(String city, String state, String specialization, Double lat, Double lon,
            Double radiusKm) {
        List<Doctor> doctors;

        if (lat != null && lon != null) {
            // Priority: Nearby search with specialization
            doctors = findDoctorsNearby(lat, lon, radiusKm != null ? radiusKm : 10.0);
            if (specialization != null && !specialization.isEmpty()) {
                doctors = doctors.stream()
                        .filter(d -> d.getSpecialization() != null
                                && d.getSpecialization().toLowerCase().contains(specialization.toLowerCase()))
                        .collect(Collectors.toList());
            }
        } else if (specialization != null && !specialization.isEmpty()) {
            if (city != null && !city.isEmpty()) {
                doctors = doctorRepository
                        .findBySpecializationContainingIgnoreCaseAndCityContainingIgnoreCase(specialization, city);
            } else if (state != null && !state.isEmpty()) {
                doctors = doctorRepository
                        .findBySpecializationContainingIgnoreCaseAndStateContainingIgnoreCase(specialization, state);
            } else {
                doctors = doctorRepository.findBySpecializationContainingIgnoreCase(specialization);
            }
        } else if (city != null && !city.isEmpty()) {
            doctors = doctorRepository
                    .findByCityContainingIgnoreCaseOrStateContainingIgnoreCaseOrFullAddressContainingIgnoreCase(city,
                            city, city);
        } else {
            doctors = doctorRepository.findAll();
        }

        return doctors;
    }

    // Simple Haversine formula to find doctors within radius
    public List<Doctor> findDoctorsNearby(Double lat, Double lon, Double radiusKm) {
        List<Doctor> allDoctors = doctorRepository.findAll();
        return allDoctors.stream()
                .filter(doctor -> doctor.getLatitude() != null && doctor.getLongitude() != null)
                .filter(doctor -> calculateDistance(lat, lon, doctor.getLatitude(), doctor.getLongitude()) <= radiusKm)
                .collect(Collectors.toList());
    }

    // Haversine formula
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        if (Double.isNaN(lat1) || Double.isNaN(lon1) || Double.isNaN(lat2) || Double.isNaN(lon2)) {
            return Double.MAX_VALUE;
        }
        final int R = 6371; // Radius of the earth
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    public List<String> getSpecializations() {
        return doctorRepository.findDistinctSpecializations();
    }

    public List<String> getCities() {
        return doctorRepository.findDistinctCities();
    }

    public List<String> getStates() {
        return doctorRepository.findDistinctStates();
    }
}
