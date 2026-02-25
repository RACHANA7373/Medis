package com.medicare.medicareplus.service;

import com.medicare.medicareplus.dto.AppointmentResponse;
import com.medicare.medicareplus.entity.*;
import com.medicare.medicareplus.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    /**
     * Maps a raw Appointment entity to a safe DTO — no UserDetails fields exposed
     */
    public AppointmentResponse toResponse(Appointment a) {
        Doctor doc = a.getDoctor();
        Patient pat = a.getPatient();
        return AppointmentResponse.builder()
                .id(a.getId())
                .doctorId(doc != null ? doc.getId() : null)
                .doctorFirstName(doc != null ? doc.getFirstName() : null)
                .doctorLastName(doc != null ? doc.getLastName() : null)
                .doctorSpecialization(doc != null ? doc.getSpecialization() : null)
                .doctorHospitalName(doc != null ? doc.getHospitalName() : null)
                .patientId(pat != null ? pat.getId() : null)
                .patientFirstName(pat != null ? pat.getFirstName() : null)
                .patientLastName(pat != null ? pat.getLastName() : null)
                .patientEmail(pat != null ? pat.getEmail() : null)
                .appointmentDateTime(a.getAppointmentDateTime())
                .status(a.getStatus())
                .priority(a.getPriority())
                .symptoms(a.getSymptoms())
                .consultationType(a.getConsultationType())
                .build();
    }

    public Appointment bookAppointment(Long patientId, Long doctorId, LocalDateTime dateTime,
            Priority priority, String symptoms, ConsultationType consultationType) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .appointmentDateTime(dateTime)
                .priority(priority)
                .symptoms(symptoms)
                .status(AppointmentStatus.PENDING)
                .consultationType(consultationType != null ? consultationType : ConsultationType.IN_CLINIC)
                .build();

        return appointmentRepository.save(appointment);
    }

    public List<AppointmentResponse> getAppointmentsForPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAppointmentsForDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public Appointment updateStatus(Long appointmentId, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        appointment.setStatus(status);
        return appointmentRepository.save(appointment);
    }
}
