package com.moviebooking.controller;

import com.moviebooking.dto.request.ScreenRequest;
import com.moviebooking.dto.response.ScreenResponse;
import com.moviebooking.service.ScreenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Screens", description = "Admin management for theatre screens")
public class ScreenController {

    private final ScreenService screenService;

    public ScreenController(ScreenService screenService) {
        this.screenService = screenService;
    }

    @GetMapping("/api/admin/theatres/{theatreId}/screens")
    @Operation(summary = "List screens belonging to a theatre (Admin)")
    public ResponseEntity<List<ScreenResponse>> getScreensByTheatre(@PathVariable Long theatreId) {
        return ResponseEntity.ok(screenService.getScreensByTheatre(theatreId));
    }

    @PostMapping("/api/admin/theatres/{theatreId}/screens")
    @Operation(summary = "Add a screen to a theatre (Admin)")
    public ResponseEntity<ScreenResponse> createScreen(
            @PathVariable Long theatreId,
            @Valid @RequestBody ScreenRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(screenService.createScreen(theatreId, request));
    }

    @PutMapping("/api/admin/screens/{screenId}")
    @Operation(summary = "Update a screen (Admin)")
    public ResponseEntity<ScreenResponse> updateScreen(
            @PathVariable Long screenId,
            @Valid @RequestBody ScreenRequest request
    ) {
        return ResponseEntity.ok(screenService.updateScreen(screenId, request));
    }

    @DeleteMapping("/api/admin/screens/{screenId}")
    @Operation(summary = "Delete a screen (Admin)")
    public ResponseEntity<Void> deleteScreen(@PathVariable Long screenId) {
        screenService.deleteScreen(screenId);
        return ResponseEntity.noContent().build();
    }
}
