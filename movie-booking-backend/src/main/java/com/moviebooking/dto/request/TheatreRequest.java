package com.moviebooking.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TheatreRequest(
        @NotBlank(message = "Theatre name is required.")
        @Size(max = 160, message = "Theatre name cannot exceed 160 characters.")
        String name,

        @NotBlank(message = "City is required.")
        @Size(max = 100, message = "City cannot exceed 100 characters.")
        String city,

        @NotBlank(message = "Address is required.")
        @Size(max = 350, message = "Address cannot exceed 350 characters.")
        String address,

        @Size(max = 25, message = "Contact number cannot exceed 25 characters.")
        String contactNumber
) {}
