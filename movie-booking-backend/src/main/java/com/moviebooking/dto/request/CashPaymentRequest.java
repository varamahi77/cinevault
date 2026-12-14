package com.moviebooking.dto.request;

import jakarta.validation.constraints.NotNull;

public record CashPaymentRequest(
        @NotNull(message = "Booking ID is required.")
        Long bookingId
) {}
