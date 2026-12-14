package com.moviebooking.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpiPaymentRequest(
        @NotNull(message = "Booking ID is required.")
        Long bookingId,

        boolean simulatedConfirmed
) {}
