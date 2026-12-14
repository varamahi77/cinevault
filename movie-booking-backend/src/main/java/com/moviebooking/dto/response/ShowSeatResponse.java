package com.moviebooking.dto.response;

import com.moviebooking.entity.SeatCategory;
import com.moviebooking.entity.ShowSeatStatus;
import java.math.BigDecimal;

public record ShowSeatResponse(
        Long id,
        Long showId,
        Long seatId,
        String rowLabel,
        Integer seatNumber,
        String seatCode,
        SeatCategory category,
        BigDecimal price,
        ShowSeatStatus status
) {}
