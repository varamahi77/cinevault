package com.moviebooking.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record TheatreResponse(
        Long id,
        String name,
        String city,
        String address,
        String contactNumber,
        int screenCount,
        List<ScreenResponse> screens,
        LocalDateTime createdAt
) {}
