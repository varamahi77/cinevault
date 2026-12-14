package com.moviebooking.dto.response;

public record UpiConfigResponse(
        String upiId,
        String merchantName,
        String simulationNotice
) {}
