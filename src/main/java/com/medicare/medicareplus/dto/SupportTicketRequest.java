package com.medicare.medicareplus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SupportTicketRequest {
    private String subject;
    private String message;
    private String priority; // "HIGH", "MEDIUM", "LOW"
}
