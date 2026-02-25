package com.medicare.medicareplus.controller;

import com.medicare.medicareplus.dto.SupportTicketRequest;
import com.medicare.medicareplus.dto.SupportTicketResponse;
import com.medicare.medicareplus.entity.User;
import com.medicare.medicareplus.service.SupportTicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN')")
    public ResponseEntity<SupportTicketResponse> createTicket(
            @RequestBody SupportTicketRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(supportTicketService.createTicket(request, currentUser));
    }

    @GetMapping("/my-tickets")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN')")
    public ResponseEntity<List<SupportTicketResponse>> getMyTickets(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(supportTicketService.getMyTickets(currentUser));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SupportTicketResponse>> getAllTickets() {
        return ResponseEntity.ok(supportTicketService.getAllTickets());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SupportTicketResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(supportTicketService.updateStatus(id, body.get("status")));
    }

    @PutMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SupportTicketResponse> assignTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(supportTicketService.assignTicket(id, currentUser.getId()));
    }
}
