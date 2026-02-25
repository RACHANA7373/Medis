package com.medicare.medicareplus.repository;

import com.medicare.medicareplus.entity.SupportTicket;
import com.medicare.medicareplus.entity.TicketStatus;
import com.medicare.medicareplus.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findBySenderOrderByCreatedAtDesc(User sender);

    List<SupportTicket> findAllByOrderByCreatedAtDesc();

    List<SupportTicket> findByStatusOrderByCreatedAtDesc(TicketStatus status);

    List<SupportTicket> findByRoleTypeOrderByCreatedAtDesc(String roleType);
}
