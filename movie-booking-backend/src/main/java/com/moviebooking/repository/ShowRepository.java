package com.moviebooking.repository;

import com.moviebooking.entity.Show;
import com.moviebooking.entity.ShowStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ShowRepository extends JpaRepository<Show, Long> {

    List<Show> findAllByOrderByShowDateAscShowTimeAsc();

    @Query("""
            SELECT s FROM Show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH s.screen
            WHERE s.movie.id = :movieId
              AND s.status = :status
              AND (:showDate IS NULL OR s.showDate = :showDate)
            ORDER BY s.showDate ASC, s.showTime ASC
            """)
    List<Show> findActiveShowsByMovie(
            @Param("movieId") Long movieId,
            @Param("status") ShowStatus status,
            @Param("showDate") LocalDate showDate
    );

    @Query("""
            SELECT s FROM Show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH s.screen
            WHERE s.movie.id = :movieId
              AND s.status = :status
              AND (s.showDate > :today OR (s.showDate = :today AND s.showTime >= :nowTime))
            ORDER BY s.showDate ASC, s.showTime ASC
            """)
    List<Show> findUpcomingActiveShowsByMovie(
            @Param("movieId") Long movieId,
            @Param("status") ShowStatus status,
            @Param("today") LocalDate today,
            @Param("nowTime") LocalTime nowTime
    );

    boolean existsByScreenIdAndShowDateAndShowTimeAndStatus(
            Long screenId, LocalDate showDate, LocalTime showTime, ShowStatus status
    );
}
