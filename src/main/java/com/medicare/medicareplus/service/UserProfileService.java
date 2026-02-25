package com.medicare.medicareplus.service;

import com.medicare.medicareplus.dto.UpdateProfileRequest;
import com.medicare.medicareplus.dto.UpdateProfileResponse;
import com.medicare.medicareplus.entity.Doctor;
import com.medicare.medicareplus.entity.Patient;
import com.medicare.medicareplus.entity.User;
import com.medicare.medicareplus.repository.DoctorRepository;
import com.medicare.medicareplus.repository.PatientRepository;
import com.medicare.medicareplus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    public UpdateProfileResponse getProfile(User user) {
        UpdateProfileResponse.UpdateProfileResponseBuilder builder = UpdateProfileResponse.builder()
                .userId(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole().name());

        if (user instanceof Doctor doctor) {
            builder.consultationFee(doctor.getConsultationFee())
                    .isAvailable(doctor.getIsAvailable())
                    .hospitalName(doctor.getHospitalName())
                    .qualification(doctor.getQualification())
                    .experience(doctor.getExperience())
                    .specialization(doctor.getSpecialization());
        } else if (user instanceof Patient patient) {
            builder.medicalHistory(patient.getMedicalHistory())
                    .contactNumber(patient.getContactNumber());
        }

        return builder.build();
    }

    public UpdateProfileResponse updateProfile(User user, UpdateProfileRequest request) {
        // Update common fields
        if (request.getFirstName() != null && !request.getFirstName().isBlank()) {
            user.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null && !request.getLastName().isBlank()) {
            user.setLastName(request.getLastName());
        }

        // Password change
        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        // Doctor-specific
        if (user instanceof Doctor doctor) {
            if (request.getConsultationFee() != null)
                doctor.setConsultationFee(request.getConsultationFee());
            if (request.getIsAvailable() != null)
                doctor.setIsAvailable(request.getIsAvailable());
            if (request.getHospitalName() != null && !request.getHospitalName().isBlank()) {
                doctor.setHospitalName(request.getHospitalName());
            }
            if (request.getQualification() != null && !request.getQualification().isBlank()) {
                doctor.setQualification(request.getQualification());
            }
            if (request.getExperience() != null && !request.getExperience().isBlank()) {
                doctor.setExperience(request.getExperience());
            }
            if (request.getSpecialization() != null && !request.getSpecialization().isBlank()) {
                doctor.setSpecialization(request.getSpecialization());
            }
            doctorRepository.save(doctor);
        } else if (user instanceof Patient patient) {
            if (request.getMedicalHistory() != null)
                patient.setMedicalHistory(request.getMedicalHistory());
            if (request.getContactNumber() != null && !request.getContactNumber().isBlank()) {
                patient.setContactNumber(request.getContactNumber());
            }
            patientRepository.save(patient);
        } else {
            userRepository.save(user);
        }

        return getProfile(user);
    }
}
