package com.medicare.medicareplus.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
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
@Table(name = "patients")
public class Patient extends User {

    @Column(columnDefinition = "TEXT")
    private String medicalHistory;

    private String bloodGroup;
    private String dateOfBirth;
    private String contactNumber;
    private String address;
}
