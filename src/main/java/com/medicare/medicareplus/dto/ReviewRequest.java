package com.medicare.medicareplus.dto;

import lombok.Data;

@Data
public class ReviewRequest {
    private Long appointmentId;
    private Long doctorId;
    private Long patientId;
    private Integer rating;
    private String comment;
}
