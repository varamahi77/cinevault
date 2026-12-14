package com.moviebooking.dto.request;

import com.moviebooking.entity.ShowStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record ShowRequest(
        @NotNull(message = "Movie ID is required.")
        Long movieId,

        @NotNull(message = "Theatre ID is required.")
        Long theatreId,

        @NotNull(message = "Screen ID is required.")
        Long screenId,

        @NotNull(message = "Show date is required.")
        LocalDate showDate,

        @NotNull(message = "Show time is required.")
        LocalTime showTime,

        @NotBlank(message = "Show format is required (e.g., 2D, 3D, IMAX).")
        @Size(max = 30, message = "Format cannot exceed 30 characters.")
        String format,

        @NotNull(message = "Silver ticket price is required.")
        @DecimalMin(value = "1.00", message = "Silver price must be greater than ₹0.")
        BigDecimal silverPrice,

        @NotNull(message = "Gold ticket price is required.")
        @DecimalMin(value = "1.00", message = "Gold price must be greater than ₹0.")
        BigDecimal goldPrice,

        @NotNull(message = "Balcony ticket price is required.")
        @DecimalMin(value = "1.00", message = "Balcony price must be greater than ₹0.")
        BigDecimal balconyPrice,

        ShowStatus status
) {}
