package com.medicare.medicareplus.service;

import com.medicare.medicareplus.dto.ReviewRequest;
import com.medicare.medicareplus.entity.*;
import com.medicare.medicareplus.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    public Review createReview(ReviewRequest req) {
        if (reviewRepository.findByAppointmentId(req.getAppointmentId()).isPresent()) {
            throw new RuntimeException("Review already submitted for this appointment");
        }
        Appointment appointment = appointmentRepository.findById(req.getAppointmentId())
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        Doctor doctor = doctorRepository.findById(req.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        Patient patient = patientRepository.findById(req.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Review review = Review.builder()
                .appointment(appointment)
                .doctor(doctor)
                .patient(patient)
                .rating(req.getRating())
                .comment(req.getComment())
                .build();

        return reviewRepository.save(review);
    }

    public List<Review> getByDoctor(Long doctorId) {
        return reviewRepository.findByDoctorId(doctorId);
    }

    public Double getAverageRating(Long doctorId) {
        Double avg = reviewRepository.findAverageRatingByDoctorId(doctorId);
        return avg != null ? Math.round(avg * 10.0) / 10.0 : null;
    }

    public boolean hasReviewed(Long appointmentId) {
        return reviewRepository.findByAppointmentId(appointmentId).isPresent();
    }
}
