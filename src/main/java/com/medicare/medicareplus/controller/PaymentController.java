package com.medicare.medicareplus.controller;

import com.medicare.medicareplus.entity.Payment;
import com.medicare.medicareplus.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<Payment> makePayment(@RequestParam Long appointmentId, @RequestParam BigDecimal amount) {
         return ResponseEntity.ok(paymentService.processPayment(appointmentId, amount));
    }
}
