package com.medicare.medicareplus.service;

import com.medicare.medicareplus.dto.AuthenticationRequest;
import com.medicare.medicareplus.dto.AuthenticationResponse;
import com.medicare.medicareplus.dto.RegisterRequest;
import com.medicare.medicareplus.entity.Doctor;
import com.medicare.medicareplus.entity.Patient;
import com.medicare.medicareplus.entity.Role;
import com.medicare.medicareplus.entity.User;
import com.medicare.medicareplus.entity.Token;
import com.medicare.medicareplus.repository.DoctorRepository;
import com.medicare.medicareplus.repository.PatientRepository;
import com.medicare.medicareplus.repository.UserRepository;
import com.medicare.medicareplus.repository.TokenRepository;
import com.medicare.medicareplus.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final TokenRepository tokenRepository;
    private final GeocodingService geocodingService;

    public AuthenticationResponse register(RegisterRequest request) {
        User user;
        if (request.getRole() == Role.DOCTOR) {
            Doctor.DoctorBuilder<?, ?> doctorBuilder = Doctor.builder()
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .role(Role.DOCTOR)
                    .specialization(request.getSpecialization())
                    .hospitalName(request.getHospitalName())
                    .consultationFee(request.getConsultationFee())
                    .experience(request.getExperience())
                    .qualification(request.getQualification())
                    .isAvailable(request.getIsAvailable() != null ? request.getIsAvailable() : true)
                    .city(request.getCity())
                    .state(request.getState())
                    .fullAddress(request.getFullAddress());

            // Auto-geocode logic
            if (request.getLatitude() != null && request.getLongitude() != null) {
                doctorBuilder.latitude(request.getLatitude()).longitude(request.getLongitude());
            } else {
                StringBuilder addressBuilder = new StringBuilder();
                if (request.getFullAddress() != null && !request.getFullAddress().isBlank()) {
                    addressBuilder.append(request.getFullAddress());
                }
                if (request.getCity() != null && !request.getCity().isBlank()) {
                    if (!addressBuilder.isEmpty())
                        addressBuilder.append(", ");
                    addressBuilder.append(request.getCity());
                }
                if (request.getState() != null && !request.getState().isBlank()) {
                    if (!addressBuilder.isEmpty())
                        addressBuilder.append(", ");
                    addressBuilder.append(request.getState());
                }
                addressBuilder.append(", India");

                double[] coords = geocodingService.geocode(addressBuilder.toString());
                if (coords != null) {
                    doctorBuilder.latitude(coords[0]).longitude(coords[1]);
                    log.info("Auto-geocoded doctor location: lat={}, lon={}", coords[0], coords[1]);
                } else {
                    log.warn("Could not geocode address for doctor: {}", addressBuilder);
                }
            }
            user = doctorRepository.save(doctorBuilder.build());
        } else if (request.getRole() == Role.PATIENT) {
            Patient patient = Patient.builder()
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .role(Role.PATIENT)
                    .medicalHistory(request.getMedicalHistory())
                    .build();
            user = patientRepository.save(patient);
        } else {
            user = User.builder()
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .role(request.getRole())
                    .build();
            user = userRepository.save(user);
        }

        var jwtToken = jwtService.generateToken(user);
        saveUserToken(user, jwtToken);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .userId(user.getId())
                .role(user.getRole().name())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .build();
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        var jwtToken = jwtService.generateToken(user);
        revokeAllUserTokens(user);
        saveUserToken(user, jwtToken);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .userId(user.getId())
                .role(user.getRole().name())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .build();
    }

    private void saveUserToken(User user, String jwtToken) {
        var token = Token.builder()
                .user(user)
                .token(jwtToken)
                .expired(false)
                .revoked(false)
                .build();
        tokenRepository.save(token);
    }

    private void revokeAllUserTokens(User user) {
        var validUserTokens = tokenRepository.findAllByUserAndExpiredFalseAndRevokedFalse(user);
        if (validUserTokens.isEmpty()) {
            return;
        }
        validUserTokens.forEach(token -> {
            token.setExpired(true);
            token.setRevoked(true);
        });
        tokenRepository.saveAll(validUserTokens);
    }
}