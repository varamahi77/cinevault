package com.moviebooking.dto.request;

import com.moviebooking.entity.SeatCategory;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record SeatBulkRequest(
        @NotEmpty(message = "At least one seat configuration is required.")
        @Valid
        List<SeatItemRequest> seats,

        boolean replaceExisting
) {
    public record SeatItemRequest(
            @NotBlank(message = "Row label is required.")
            String rowLabel,

            @NotNull(message = "Seat number is required.")
            @Min(value = 1, message = "Seat number must be positive.")
            Integer seatNumber,

            @NotNull(message = "Seat category is required.")
            SeatCategory category,

            boolean active
    ) {}
}
