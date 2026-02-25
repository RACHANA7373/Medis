package com.medicare.medicareplus.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "doctor_slots")
public class DoctorSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;



    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    @JsonIgnore
    private Doctor doctor;


    private String dayOfWeek; // MONDAY, TUESDAY, etc.
    private String startTime; // "09:00"
    private String endTime; // "09:30"
    private Boolean isBooked;

    @PrePersist
    protected void init() {
        if (isBooked == null)
            isBooked = false;
    }
}
