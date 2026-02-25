package com.medicare.medicareplus.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.medicare.medicareplus.entity.Payment;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
}
