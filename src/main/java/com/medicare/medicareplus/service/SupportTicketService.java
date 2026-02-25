package com.medicare.medicareplus.service;

import com.medicare.medicareplus.dto.SupportTicketRequest;
import com.medicare.medicareplus.dto.SupportTicketResponse;
import com.medicare.medicareplus.entity.*;
import com.medicare.medicareplus.repository.SupportTicketRepository;
import com.medicare.medicareplus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SupportTicketService {

    private final SupportTicketRepository ticketRepository;
    private final UserRepository userRepository;

    public SupportTicketResponse createTicket(SupportTicketRequest request, User sender) {
        Priority priority;
        try {
            priority = Priority.valueOf(request.getPriority().toUpperCase());
        } catch (Exception e) {
            priority = Priority.MEDIUM;
        }

        SupportTicket ticket = SupportTicket.builder()
                .subject(request.getSubject())
                .message(request.getMessage())
                .priority(priority)
                .status(TicketStatus.OPEN)
                .roleType(sender.getRole().name())
                .sender(sender)
                .build();

        SupportTicket saved = ticketRepository.save(ticket);
        return toResponse(saved);
    }

    public List<SupportTicketResponse> getMyTickets(User sender) {
        return ticketRepository.findBySenderOrderByCreatedAtDesc(sender)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @PreAuthorize("hasRole('ADMIN')")
    public List<SupportTicketResponse> getAllTickets() {
        return ticketRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @PreAuthorize("hasRole('ADMIN')")
    public SupportTicketResponse updateStatus(Long id, String status) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
        ticket.setStatus(TicketStatus.valueOf(status.toUpperCase()));
        return toResponse(ticketRepository.save(ticket));
    }

    @PreAuthorize("hasRole('ADMIN')")
    public SupportTicketResponse assignTicket(Long id, Long adminUserId) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));
        ticket.setAssignedTo(admin);
        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }
        return toResponse(ticketRepository.save(ticket));
    }

    private SupportTicketResponse toResponse(SupportTicket ticket) {
        String senderName = ticket.getSender().getFirstName() + " " + ticket.getSender().getLastName();
        String assignedName = ticket.getAssignedTo() != null
                ? ticket.getAssignedTo().getFirstName() + " " + ticket.getAssignedTo().getLastName()
                : null;

        return SupportTicketResponse.builder()
                .id(ticket.getId())
                .subject(ticket.getSubject())
                .message(ticket.getMessage())
                .status(ticket.getStatus().name())
                .priority(ticket.getPriority().name())
                .roleType(ticket.getRoleType())
                .createdAt(ticket.getCreatedAt())
                .senderName(senderName)
                .senderEmail(ticket.getSender().getEmail())
                .assignedToName(assignedName)
                .build();
    }
}
