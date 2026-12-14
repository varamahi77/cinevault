package com.moviebooking.dto.response;

import com.moviebooking.entity.PaymentMethod;
import com.moviebooking.entity.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        Long bookingId,
        BigDecimal amount,
        PaymentMethod method,
        PaymentStatus status,
        String transactionReference,
        String upiId,
        String confirmationNumber,
        String verifiedByAdminEmail,
        LocalDateTime paidAt,
        LocalDateTime createdAt
) {}
