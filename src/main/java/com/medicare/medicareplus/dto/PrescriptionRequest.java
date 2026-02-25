package com.medicare.medicareplus.dto;

import lombok.Data;
import java.util.List;

@Data
public class PrescriptionRequest {
    private Long appointmentId;
    private Long doctorId;
    private Long patientId;
    private String diagnosis;
    private List<MedicineEntry> medicines;
    private String notes;

    @Data
    public static class MedicineEntry {
        private String medicineName;
        private int quantity;
        private String schedule;
    }
}
