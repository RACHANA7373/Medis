package com.medicare.medicareplus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UpdateProfileRequest {
    // Common fields
    private String firstName;
    private String lastName;
    private String email;
    private String currentPassword;
    private String newPassword;

    // Doctor-specific fields
    private Double consultationFee;
    private Boolean isAvailable;
    private String hospitalName;
    private String qualification;
    private String experience;
    private String specialization;

    // Patient-specific fields
    private String medicalHistory;
    private String contactNumber;
}
