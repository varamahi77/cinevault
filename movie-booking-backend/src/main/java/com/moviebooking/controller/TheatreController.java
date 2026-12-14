package com.moviebooking.controller;

import com.moviebooking.dto.request.TheatreRequest;
import com.moviebooking.dto.response.TheatreResponse;
import com.moviebooking.dto.response.TheatreShowtimeResponse;
import com.moviebooking.service.TheatreService;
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
@Tag(name = "Theatres", description = "Theatre listings and admin theatre management")
public class TheatreController {

    private final TheatreService theatreService;

    public TheatreController(TheatreService theatreService) {
        this.theatreService = theatreService;
    }

    @GetMapping("/api/theatres")
    @Operation(summary = "List all theatres")
    public ResponseEntity<List<TheatreResponse>> getAllTheatres() {
        return ResponseEntity.ok(theatreService.getAllTheatres());
    }

    @GetMapping("/api/theatres/{id}")
    @Operation(summary = "Get theatre details by ID")
    public ResponseEntity<TheatreResponse> getTheatreById(@PathVariable Long id) {
        return ResponseEntity.ok(theatreService.getTheatreById(id));
    }

    @GetMapping("/api/movies/{movieId}/theatres")
    @Operation(summary = "Get theatres screening a specific movie with active showtimes")
    public ResponseEntity<List<TheatreShowtimeResponse>> getTheatresByMovie(
            @PathVariable Long movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(theatreService.getTheatresByMovie(movieId, date));
    }

    @PostMapping("/api/admin/theatres")
    @Operation(summary = "Create a new theatre (Admin)")
    public ResponseEntity<TheatreResponse> createTheatre(@Valid @RequestBody TheatreRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(theatreService.createTheatre(request));
    }

    @PutMapping("/api/admin/theatres/{id}")
    @Operation(summary = "Update a theatre (Admin)")
    public ResponseEntity<TheatreResponse> updateTheatre(
            @PathVariable Long id,
            @Valid @RequestBody TheatreRequest request
    ) {
        return ResponseEntity.ok(theatreService.updateTheatre(id, request));
    }

    @DeleteMapping("/api/admin/theatres/{id}")
    @Operation(summary = "Delete a theatre (Admin)")
    public ResponseEntity<Void> deleteTheatre(@PathVariable Long id) {
        theatreService.deleteTheatre(id);
        return ResponseEntity.noContent().build();
    }
}
