package com.medicare.medicareplus.service;

import com.medicare.medicareplus.entity.Appointment;
import com.medicare.medicareplus.entity.Payment;
import com.medicare.medicareplus.entity.PaymentStatus;
import com.medicare.medicareplus.repository.AppointmentRepository;
import com.medicare.medicareplus.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;

    public Payment processPayment(Long appointmentId, BigDecimal amount) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        
        Payment payment = Payment.builder()
                .appointment(appointment)
                .amount(amount)
                .paymentDate(LocalDateTime.now())
                .transactionId(UUID.randomUUID().toString())
                .status(PaymentStatus.SUCCESS) // Simulating success
                .build();
        
        return paymentRepository.save(payment);
    }
}
