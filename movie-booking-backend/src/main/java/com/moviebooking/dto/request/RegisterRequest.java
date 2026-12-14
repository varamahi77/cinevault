package com.moviebooking.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        String fullName,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 160, message = "Email cannot exceed 160 characters.")
        String email,

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = "^[0-9+\\-\\s]{10,15}$", message = "Please enter a valid 10 to 15 digit phone number.")
        String phoneNumber,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters.")
        @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$",
                message = "Password must include uppercase, lowercase, and at least one number."
        )
        String password,

        @NotBlank(message = "Confirm password is required.")
        String confirmPassword
) {}
