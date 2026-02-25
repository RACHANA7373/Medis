package com.medicare.medicareplus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SupportTicketResponse {
    private Long id;
    private String subject;
    private String message;
    private String status;
    private String priority;
    private String roleType;
    private LocalDateTime createdAt;
    private String senderName;
    private String senderEmail;
    private String assignedToName;
}
