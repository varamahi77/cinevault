package com.moviebooking.dto.response;

import com.moviebooking.entity.MovieStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record MovieResponse(
        Long id,
        String title,
        String description,
        String language,
        String genre,
        Integer durationMinutes,
        String certification,
        BigDecimal rating,
        LocalDate releaseDate,
        MovieStatus status,
        String posterUrl,
        boolean featured,
        boolean popular,
        LocalDateTime createdAt
) {}
