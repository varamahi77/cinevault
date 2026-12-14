package com.moviebooking.dto.request;

import com.moviebooking.entity.MovieStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record MovieRequest(
        @NotBlank(message = "Movie title is required.")
        @Size(max = 200, message = "Movie title cannot exceed 200 characters.")
        String title,

        @NotBlank(message = "Movie description is required.")
        @Size(max = 3000, message = "Description cannot exceed 3000 characters.")
        String description,

        @NotBlank(message = "Language is required.")
        @Size(max = 60, message = "Language cannot exceed 60 characters.")
        String language,

        @NotBlank(message = "Genre is required.")
        @Size(max = 120, message = "Genre cannot exceed 120 characters.")
        String genre,

        @NotNull(message = "Duration in minutes is required.")
        @Min(value = 1, message = "Duration must be at least 1 minute.")
        @Max(value = 600, message = "Duration cannot exceed 600 minutes.")
        Integer durationMinutes,

        @NotBlank(message = "Certification is required (e.g., U, UA, A).")
        @Size(max = 20, message = "Certification cannot exceed 20 characters.")
        String certification,

        @NotNull(message = "Movie rating is required.")
        @DecimalMin(value = "0.0", message = "Rating must be at least 0.0.")
        @DecimalMax(value = "10.0", message = "Rating cannot exceed 10.0.")
        BigDecimal rating,

        @NotNull(message = "Release date is required.")
        LocalDate releaseDate,

        @NotNull(message = "Movie status is required.")
        MovieStatus status,

        boolean featured,

        boolean popular
) {}
