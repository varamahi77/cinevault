package com.moviebooking.dto.response;

import com.moviebooking.entity.SeatCategory;
import java.math.BigDecimal;

public record BookingSeatResponse(
        Long id,
        Long showSeatId,
        String seatCode,
        SeatCategory category,
        BigDecimal price
) {}
