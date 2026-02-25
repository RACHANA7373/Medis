package com.medicare.medicareplus.dto;

import com.medicare.medicareplus.entity.ConsultationType;
import com.medicare.medicareplus.entity.Priority;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AppointmentRequest {
    private Long doctorId;
    private Long patientId;
    private LocalDateTime dateTime;
    private Priority priority;
    private String symptoms;
    private ConsultationType consultationType;
}
