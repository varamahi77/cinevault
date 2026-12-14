package com.moviebooking.service;

import com.moviebooking.dto.request.MovieRequest;
import com.moviebooking.dto.response.MovieResponse;
import com.moviebooking.entity.Movie;
import com.moviebooking.entity.MovieStatus;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.repository.MovieRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class MovieService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private final MovieRepository movieRepository;

    @Value("${app.upload.dir:/app/uploads/posters}")
    private String uploadDir;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    @Transactional(readOnly = true)
    public List<MovieResponse> getMovies(String search, String language, String genre, MovieStatus status) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        String cleanLanguage = (language == null || language.isBlank()) ? null : language.trim();
        String cleanGenre = (genre == null || genre.isBlank()) ? null : genre.trim();
        return movieRepository.searchMovies(cleanSearch, cleanLanguage, cleanGenre, status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MovieResponse getMovieById(Long id) {
        Movie movie = findMovieOrThrow(id);
        return toResponse(movie);
    }

    @Transactional
    public MovieResponse createMovie(MovieRequest request) {
        Movie movie = new Movie();
        applyRequest(movie, request);
        return toResponse(movieRepository.save(movie));
    }

    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request) {
        Movie movie = findMovieOrThrow(id);
        applyRequest(movie, request);
        return toResponse(movieRepository.save(movie));
    }

    @Transactional
    public void deleteMovie(Long id) {
        Movie movie = findMovieOrThrow(id);
        movieRepository.delete(movie);
    }

    @Transactional
    public MovieResponse uploadPoster(Long id, MultipartFile file) {
        Movie movie = findMovieOrThrow(id);
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a poster image file to upload.");
        }

        String originalName = file.getOriginalFilename() == null ? "poster.jpg" : file.getOriginalFilename();
        String extension = extractSafeExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Only JPG, JPEG, PNG, and WEBP poster images are supported.");
        }

        try {
            Path baseDir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(baseDir);

            String storedFilename = "movie-" + id + "-" + UUID.randomUUID() + "." + extension;
            Path targetPath = baseDir.resolve(storedFilename).normalize();
            if (!targetPath.startsWith(baseDir)) {
                throw new IllegalArgumentException("Invalid poster file path.");
            }

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            movie.setPosterPath("/api/posters/" + storedFilename);
            return toResponse(movieRepository.save(movie));
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store poster image.", ex);
        }
    }

    public Movie findMovieOrThrow(Long id) {
        return movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with ID: " + id));
    }

    private void applyRequest(Movie movie, MovieRequest request) {
        movie.setTitle(request.title().trim());
        movie.setDescription(request.description().trim());
        movie.setLanguage(request.language().trim());
        movie.setGenre(request.genre().trim());
        movie.setDurationMinutes(request.durationMinutes());
        movie.setCertification(request.certification().trim().toUpperCase());
        movie.setRating(request.rating());
        movie.setReleaseDate(request.releaseDate());
        movie.setStatus(request.status());
        movie.setFeatured(request.featured());
        movie.setPopular(request.popular());
    }

    private String extractSafeExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) {
            return "";
        }
        return filename.substring(idx + 1).toLowerCase();
    }

    public MovieResponse toResponse(Movie movie) {
        return new MovieResponse(
                movie.getId(),
                movie.getTitle(),
                movie.getDescription(),
                movie.getLanguage(),
                movie.getGenre(),
                movie.getDurationMinutes(),
                movie.getCertification(),
                movie.getRating(),
                movie.getReleaseDate(),
                movie.getStatus(),
                movie.getPosterPath(),
                movie.isFeatured(),
                movie.isPopular(),
                movie.getCreatedAt()
        );
    }
}
