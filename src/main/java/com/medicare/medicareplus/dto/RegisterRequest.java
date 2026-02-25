package com.medicare.medicareplus.dto;

import com.medicare.medicareplus.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import lombok.Getter;
import lombok.Setter;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class RegisterRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String password;
    private Role role;

    private String specialization; // For Doctor
    private String hospitalName; // For Doctor
    private Double latitude; // For Doctor
    private Double longitude; // For Doctor
    private Double consultationFee; // For Doctor
    private String experience; // For Doctor
    private String qualification; // For Doctor
    private Boolean isAvailable; // For Doctor
    private String city; // For Doctor
    private String state; // For Doctor
    private String fullAddress; // For Doctor

    private String medicalHistory; // For Patient
}
