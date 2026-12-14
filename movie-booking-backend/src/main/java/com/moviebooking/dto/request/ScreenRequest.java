package com.moviebooking.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ScreenRequest(
        @NotBlank(message = "Screen name is required.")
        @Size(max = 80, message = "Screen name cannot exceed 80 characters.")
        String name,

        @NotNull(message = "Screen capacity is required.")
        @Min(value = 1, message = "Capacity must be at least 1 seat.")
        @Max(value = 1000, message = "Capacity cannot exceed 1000 seats.")
        Integer capacity
) {}
