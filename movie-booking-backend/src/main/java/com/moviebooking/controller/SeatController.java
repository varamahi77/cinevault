package com.moviebooking.controller;

import com.moviebooking.dto.request.SeatBulkRequest;
import com.moviebooking.dto.response.SeatResponse;
import com.moviebooking.dto.response.ShowSeatResponse;
import com.moviebooking.service.SeatService;
import com.moviebooking.service.ShowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Seats", description = "Screen seat layout configuration and show seat availability")
public class SeatController {

    private final SeatService seatService;
    private final ShowService showService;

    public SeatController(SeatService seatService, ShowService showService) {
        this.seatService = seatService;
        this.showService = showService;
    }

    @GetMapping("/api/admin/screens/{screenId}/seats")
    @Operation(summary = "Get physical seat layout for a screen (Admin)")
    public ResponseEntity<List<SeatResponse>> getSeatsByScreen(@PathVariable Long screenId) {
        return ResponseEntity.ok(seatService.getSeatsByScreen(screenId));
    }

    @PostMapping("/api/admin/screens/{screenId}/seats")
    @Operation(summary = "Configure Silver, Gold, and Balcony seats for a screen (Admin)")
    public ResponseEntity<List<SeatResponse>> configureSeats(
            @PathVariable Long screenId,
            @Valid @RequestBody SeatBulkRequest request
    ) {
        return ResponseEntity.ok(seatService.configureSeats(screenId, request));
    }

    @PatchMapping("/api/admin/seats/{seatId}/status")
    @Operation(summary = "Enable or disable a physical seat (Admin)")
    public ResponseEntity<SeatResponse> toggleSeatActive(
            @PathVariable Long seatId,
            @RequestParam boolean active
    ) {
        return ResponseEntity.ok(seatService.toggleSeatActive(seatId, active));
    }

    @GetMapping("/api/shows/{showId}/seats")
    @Operation(summary = "Get show-specific seat availability and pricing")
    public ResponseEntity<List<ShowSeatResponse>> getShowSeats(@PathVariable Long showId) {
        return ResponseEntity.ok(showService.getShowSeats(showId));
    }
}
