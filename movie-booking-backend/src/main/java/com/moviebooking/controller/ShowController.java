package com.moviebooking.controller;

import com.moviebooking.dto.request.ShowRequest;
import com.moviebooking.dto.response.ShowResponse;
import com.moviebooking.service.ShowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@Tag(name = "Shows", description = "Showtime discovery and admin show scheduling")
public class ShowController {

    private final ShowService showService;

    public ShowController(ShowService showService) {
        this.showService = showService;
    }

    @GetMapping("/api/movies/{movieId}/shows")
    @Operation(summary = "List active shows for a movie, optionally filtered by date")
    public ResponseEntity<List<ShowResponse>> getShowsByMovie(
            @PathVariable Long movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(showService.getShowsByMovie(movieId, date));
    }

    @GetMapping("/api/shows/{id}")
    @Operation(summary = "Get show details by ID")
    public ResponseEntity<ShowResponse> getShowById(@PathVariable Long id) {
        return ResponseEntity.ok(showService.getShowById(id));
    }

    @GetMapping("/api/admin/shows")
    @Operation(summary = "List all shows across all theatres (Admin)")
    public ResponseEntity<List<ShowResponse>> getAllShows() {
        return ResponseEntity.ok(showService.getAllShows());
    }

    @PostMapping("/api/admin/shows")
    @Operation(summary = "Schedule and publish a new show (Admin)")
    public ResponseEntity<ShowResponse> createShow(@Valid @RequestBody ShowRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(showService.createShow(request));
    }

    @PutMapping("/api/admin/shows/{id}")
    @Operation(summary = "Update show timing, format, or prices (Admin)")
    public ResponseEntity<ShowResponse> updateShow(
            @PathVariable Long id,
            @Valid @RequestBody ShowRequest request
    ) {
        return ResponseEntity.ok(showService.updateShow(id, request));
    }

    @DeleteMapping("/api/admin/shows/{id}")
    @Operation(summary = "Cancel a scheduled show (Admin)")
    public ResponseEntity<Void> deleteShow(@PathVariable Long id) {
        showService.cancelOrDeleteShow(id);
        return ResponseEntity.noContent().build();
    }
}
