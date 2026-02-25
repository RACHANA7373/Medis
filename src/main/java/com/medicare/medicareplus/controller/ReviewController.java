package com.medicare.medicareplus.controller;

import com.medicare.medicareplus.dto.ReviewRequest;
import com.medicare.medicareplus.entity.Review;
import com.medicare.medicareplus.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<Review> create(@RequestBody ReviewRequest request) {
        return ResponseEntity.ok(reviewService.createReview(request));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Review>> getByDoctor(@PathVariable Long doctorId) {
        return ResponseEntity.ok(reviewService.getByDoctor(doctorId));
    }

    @GetMapping("/doctor/{doctorId}/rating")
    public ResponseEntity<Map<String, Object>> getAverageRating(@PathVariable Long doctorId) {
        Double avg = reviewService.getAverageRating(doctorId);
        long count = reviewService.getByDoctor(doctorId).size();
        return ResponseEntity.ok(Map.of(
                "averageRating", avg != null ? avg : 0.0,
                "totalReviews", count));
    }

    @GetMapping("/appointment/{appointmentId}/exists")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<Map<String, Boolean>> hasReviewed(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(Map.of("reviewed", reviewService.hasReviewed(appointmentId)));
    }
}
