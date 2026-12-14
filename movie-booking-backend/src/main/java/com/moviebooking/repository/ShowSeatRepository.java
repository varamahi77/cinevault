package com.moviebooking.repository;

import com.moviebooking.entity.ShowSeat;
import com.moviebooking.entity.ShowSeatStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ShowSeatRepository extends JpaRepository<ShowSeat, Long> {

    @Query("""
            SELECT ss FROM ShowSeat ss
            JOIN FETCH ss.seat s
            WHERE ss.show.id = :showId
            ORDER BY s.rowLabel ASC, s.seatNumber ASC
            """)
    List<ShowSeat> findByShowIdOrdered(@Param("showId") Long showId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT ss FROM ShowSeat ss
            JOIN FETCH ss.seat s
            WHERE ss.id IN :showSeatIds AND ss.show.id = :showId
            """)
    List<ShowSeat> findAllByIdInAndShowIdForUpdate(
            @Param("showSeatIds") List<Long> showSeatIds,
            @Param("showId") Long showId
    );

    long countByShowIdAndStatus(Long showId, ShowSeatStatus status);

    long countByShowId(Long showId);
}
