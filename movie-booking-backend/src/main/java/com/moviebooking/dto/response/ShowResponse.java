package com.moviebooking.dto.response;

import com.moviebooking.entity.ShowStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record ShowResponse(
        Long id,
        Long movieId,
        String movieTitle,
        String moviePosterUrl,
        String movieCertification,
        String movieLanguage,
        Integer movieDurationMinutes,
        Long theatreId,
        String theatreName,
        String theatreCity,
        String theatreAddress,
        Long screenId,
        String screenName,
        LocalDate showDate,
        LocalTime showTime,
        String format,
        BigDecimal silverPrice,
        BigDecimal goldPrice,
        BigDecimal balconyPrice,
        ShowStatus status,
        long availableSeats,
        long totalSeats,
        LocalDateTime createdAt
) {}
