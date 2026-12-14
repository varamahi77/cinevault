package com.moviebooking.dto.response;

import java.time.LocalDateTime;

public record ScreenResponse(
        Long id,
        Long theatreId,
        String theatreName,
        String name,
        Integer capacity,
        long configuredSeatCount,
        LocalDateTime createdAt
) {}
