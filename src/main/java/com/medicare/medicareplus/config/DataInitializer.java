package com.medicare.medicareplus.config;

import com.medicare.medicareplus.entity.Doctor;
import com.medicare.medicareplus.entity.Patient;
import com.medicare.medicareplus.entity.Role;
import com.medicare.medicareplus.entity.User;
import com.medicare.medicareplus.repository.DoctorRepository;
import com.medicare.medicareplus.repository.PatientRepository;
import com.medicare.medicareplus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner initData() {
        return args -> {

            // ── Admin ──────────────────────────────────────────────────────────
            User admin = userRepository.findByEmail("admin@medicare.com").orElseGet(() -> {
                User u = User.builder()
                        .firstName("Super")
                        .lastName("Admin")
                        .email("admin@medicare.com")
                        .role(Role.ADMIN)
                        .build();
                return u;
            });
            admin.setPassword(passwordEncoder.encode("admin123"));
            userRepository.save(admin);
            log.info("Admin user ready: admin@medicare.com / admin123");

            // ── Doctor ─────────────────────────────────────────────────────────
            Doctor doctor = doctorRepository.findByEmail("doctor@medicare.com").orElseGet(() -> {
                Doctor d = new Doctor();
                d.setFirstName("John");
                d.setLastName("Doe");
                d.setEmail("doctor@medicare.com");
                d.setRole(Role.DOCTOR);
                d.setSpecialization("Cardiologist");
                d.setHospitalName("City Hospital");
                d.setExperience("10 years");
                d.setConsultationFee(100.0);
                d.setIsAvailable(true);
                d.setLatitude(40.7128);
                d.setLongitude(-74.0060);
                return d;
            });
            doctor.setPassword(passwordEncoder.encode("doctor123"));
            doctorRepository.save(doctor);
            log.info("Doctor user ready: doctor@medicare.com / doctor123");

            // ── Patient ────────────────────────────────────────────────────────
            Patient patient = patientRepository.findByEmail("patient@medicare.com").orElseGet(() -> {
                Patient p = new Patient();
                p.setFirstName("Jane");
                p.setLastName("Smith");
                p.setEmail("patient@medicare.com");
                p.setRole(Role.PATIENT);
                p.setMedicalHistory("None");
                p.setContactNumber("1234567890");
                return p;
            });
            patient.setPassword(passwordEncoder.encode("patient123"));
            patientRepository.save(patient);
            log.info("Patient user ready: patient@medicare.com / patient123");
        };
    }
}
