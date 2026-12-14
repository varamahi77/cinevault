package com.moviebooking.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI movieBookingOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CineVault Movie Ticket Booking API")
                        .description("REST API for CineVault Movie Ticket Booking System (Customer Booking Flow & Admin Operations)")
                        .version("1.0.0")
                        .contact(new Contact().name("CineVault Engineering")));
    }
}
