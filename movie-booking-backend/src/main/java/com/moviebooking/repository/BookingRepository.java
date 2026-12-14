package com.moviebooking.repository;

import com.moviebooking.entity.Booking;
import com.moviebooking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.user
            JOIN FETCH b.show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH s.screen
            LEFT JOIN FETCH b.payment
            WHERE b.user.id = :userId
            ORDER BY b.createdAt DESC
            """)
    List<Booking> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("""
            SELECT DISTINCT b FROM Booking b
            JOIN FETCH b.user
            JOIN FETCH b.show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH s.screen
            LEFT JOIN FETCH b.payment
            ORDER BY b.createdAt DESC
            """)
    List<Booking> findAllWithDetails();

    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.user
            JOIN FETCH b.show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH s.screen
            LEFT JOIN FETCH b.payment
            WHERE b.id = :id
            """)
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    Optional<Booking> findByConfirmationNumber(String confirmationNumber);

    boolean existsByBookingCode(String bookingCode);

    boolean existsByConfirmationNumber(String confirmationNumber);

    long countByStatus(BookingStatus status);
}
