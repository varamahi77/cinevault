package com.moviebooking.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record BookingRequest(
        @NotNull(message = "Show ID is required.")
        Long showId,

        @NotEmpty(message = "Please select at least 1 seat.")
        @Size(min = 1, max = 10, message = "You can book between 1 and 10 seats per booking.")
        List<Long> showSeatIds
) {}
