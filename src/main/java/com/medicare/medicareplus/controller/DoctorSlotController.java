package com.medicare.medicareplus.controller;

import com.medicare.medicareplus.entity.DoctorSlot;
import com.medicare.medicareplus.service.DoctorSlotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;



@RestController
@RequestMapping("/api/slots")
@RequiredArgsConstructor
public class DoctorSlotController {

    private final DoctorSlotService slotService;

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<DoctorSlot>> getSlots(@PathVariable Long doctorId) {
        return ResponseEntity.ok(slotService.getSlots(doctorId));
    }

    @GetMapping("/doctor/{doctorId}/available")
    public ResponseEntity<List<DoctorSlot>> getAvailableSlots(@PathVariable Long doctorId) {
        return ResponseEntity.ok(slotService.getAvailableSlots(doctorId));
    }

    @PostMapping("/doctor/{doctorId}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<DoctorSlot> addSlot(
            @PathVariable Long doctorId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(slotService.addSlot(
                doctorId,
                body.get("dayOfWeek"),
                body.get("startTime"),
                body.get("endTime")));
    }

    @PutMapping("/{slotId}/book")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<DoctorSlot> bookSlot(@PathVariable Long slotId) {
        return ResponseEntity.ok(slotService.bookSlot(slotId));
    }

    @DeleteMapping("/{slotId}")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<Void> deleteSlot(@PathVariable Long slotId) {
        slotService.deleteSlot(slotId);
        return ResponseEntity.noContent().build();
    }
}
