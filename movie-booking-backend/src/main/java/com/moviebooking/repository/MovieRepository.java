package com.moviebooking.repository;

import com.moviebooking.entity.Movie;
import com.moviebooking.entity.MovieStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findByStatusOrderByReleaseDateDesc(MovieStatus status);
    List<Movie> findAllByOrderByCreatedAtDesc();

    @Query("""
            SELECT m FROM Movie m
            WHERE (:search IS NULL OR LOWER(m.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(m.genre) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:language IS NULL OR LOWER(m.language) = LOWER(:language))
              AND (:genre IS NULL OR LOWER(m.genre) LIKE LOWER(CONCAT('%', :genre, '%')))
              AND (:status IS NULL OR m.status = :status)
            ORDER BY m.featured DESC, m.releaseDate DESC
            """)
    List<Movie> searchMovies(
            @Param("search") String search,
            @Param("language") String language,
            @Param("genre") String genre,
            @Param("status") MovieStatus status
    );
}
