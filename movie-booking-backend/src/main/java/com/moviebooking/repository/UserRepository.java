package com.moviebooking.repository;

import com.moviebooking.entity.Role;
import com.moviebooking.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRole(Role role);
    List<User> findByRoleOrderByCreatedAtDesc(Role role);
}
