package com.moviebooking.dto.response;

import java.math.BigDecimal;

public record AdminDashboardResponse(
        long totalCustomers,
        long totalMovies,
        long totalTheatres,
        long totalScreens,
        long totalShows,
        long totalBookings,
        long confirmedBookings,
        long cancelledBookings,
        BigDecimal totalRevenue,
        long pendingCashPayments
) {}
