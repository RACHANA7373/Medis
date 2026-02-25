package com.medicare.medicareplus.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "doctors")
public class Doctor extends User {

    private String specialization;
    private String hospitalName;
    private Double latitude;
    private Double longitude;
    private Double consultationFee;
    private Boolean isAvailable;
    private String experience;
    private String qualification;
    private String city;
    private String state;
    private String fullAddress;
}
