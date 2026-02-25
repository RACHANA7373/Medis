package com.medicare.medicareplus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UpdateProfileResponse {
    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String role;

    // Doctor-specific
    private Double consultationFee;
    private Boolean isAvailable;
    private String hospitalName;
    private String qualification;
    private String experience;
    private String specialization;

    // Patient-specific
    private String medicalHistory;
    private String contactNumber;
}
