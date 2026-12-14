package com.moviebooking.config;

import com.moviebooking.entity.Role;
import com.moviebooking.entity.User;
import com.moviebooking.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminBootstrapConfig {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapConfig.class);

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.full-name:System Administrator}")
    private String adminFullName;

    @Value("${app.admin.phone:9999999999}")
    private String adminPhone;

    @Bean
    public CommandLineRunner bootstrapAdminUser(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
                log.info("ADMIN_EMAIL or ADMIN_PASSWORD not configured; skipping initial admin bootstrap.");
                return;
            }

            if (userRepository.existsByEmailIgnoreCase(adminEmail.trim())) {
                return;
            }

            User admin = new User();
            admin.setFullName(adminFullName);
            admin.setEmail(adminEmail.trim().toLowerCase());
            admin.setPhoneNumber(adminPhone);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            log.info("Initial ADMIN account bootstrapped from environment configuration.");
        };
    }
}
