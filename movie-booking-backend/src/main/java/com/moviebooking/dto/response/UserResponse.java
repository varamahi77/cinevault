package com.moviebooking.dto.response;

import com.moviebooking.entity.Role;
import java.time.LocalDateTime;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phoneNumber,
        Role role,
        LocalDateTime createdAt
) {}
