package com.moviebooking.dto.response;

import com.moviebooking.entity.SeatCategory;

public record SeatResponse(
        Long id,
        Long screenId,
        String rowLabel,
        Integer seatNumber,
        String seatCode,
        SeatCategory category,
        boolean active
) {}
