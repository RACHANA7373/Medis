package com.medicare.medicareplus.dto;

import com.medicare.medicareplus.entity.AppointmentStatus;
import com.medicare.medicareplus.entity.ConsultationType;
import com.medicare.medicareplus.entity.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentResponse {

    private Long id;

    // Doctor fields
    private Long doctorId;
    private String doctorFirstName;
    private String doctorLastName;
    private String doctorSpecialization;
    private String doctorHospitalName;

    // Patient fields
    private Long patientId;
    private String patientFirstName;
    private String patientLastName;
    private String patientEmail;

    private LocalDateTime appointmentDateTime;
    private AppointmentStatus status;
    private Priority priority;
    private String symptoms;
    private ConsultationType consultationType;
}
