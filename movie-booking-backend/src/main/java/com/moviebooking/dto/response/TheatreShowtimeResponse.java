package com.moviebooking.dto.response;

import java.util.List;

public record TheatreShowtimeResponse(
        Long theatreId,
        String theatreName,
        String city,
        String address,
        List<ShowResponse> shows
) {}
