package com.moviebooking.service;

import com.moviebooking.dto.request.TheatreRequest;
import com.moviebooking.dto.response.ScreenResponse;
import com.moviebooking.dto.response.ShowResponse;
import com.moviebooking.dto.response.TheatreResponse;
import com.moviebooking.dto.response.TheatreShowtimeResponse;
import com.moviebooking.entity.Show;
import com.moviebooking.entity.ShowSeatStatus;
import com.moviebooking.entity.ShowStatus;
import com.moviebooking.entity.Theatre;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.repository.SeatRepository;
import com.moviebooking.repository.ShowRepository;
import com.moviebooking.repository.ShowSeatRepository;
import com.moviebooking.repository.TheatreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class TheatreService {

    private final TheatreRepository theatreRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final MovieService movieService;

    public TheatreService(
            TheatreRepository theatreRepository,
            SeatRepository seatRepository,
            ShowRepository showRepository,
            ShowSeatRepository showSeatRepository,
            MovieService movieService
    ) {
        this.theatreRepository = theatreRepository;
        this.seatRepository = seatRepository;
        this.showRepository = showRepository;
        this.showSeatRepository = showSeatRepository;
        this.movieService = movieService;
    }

    @Transactional(readOnly = true)
    public List<TheatreResponse> getAllTheatres() {
        return theatreRepository.findAllByOrderByNameAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TheatreResponse getTheatreById(Long id) {
        return toResponse(findTheatreOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<TheatreShowtimeResponse> getTheatresByMovie(Long movieId, LocalDate date) {
        movieService.findMovieOrThrow(movieId);
        List<Show> activeShows = showRepository.findActiveShowsByMovie(movieId, ShowStatus.ACTIVE, date);

        LocalDateTime now = LocalDateTime.now();
        Map<Long, TheatreShowtimeResponse> grouped = new LinkedHashMap<>();

        for (Show show : activeShows) {
            if (LocalDateTime.of(show.getShowDate(), show.getShowTime()).isBefore(now)) {
                continue;
            }
            Theatre t = show.getTheatre();
            TheatreShowtimeResponse entry = grouped.computeIfAbsent(t.getId(), id -> new TheatreShowtimeResponse(
                    t.getId(),
                    t.getName(),
                    t.getCity(),
                    t.getAddress(),
                    new java.util.ArrayList<>()
            ));
            long available = showSeatRepository.countByShowIdAndStatus(show.getId(), ShowSeatStatus.AVAILABLE);
            long total = showSeatRepository.countByShowId(show.getId());
            entry.shows().add(toShowResponse(show, available, total));
        }

        return List.copyOf(grouped.values());
    }

    @Transactional
    public TheatreResponse createTheatre(TheatreRequest request) {
        Theatre theatre = new Theatre();
        applyRequest(theatre, request);
        return toResponse(theatreRepository.save(theatre));
    }

    @Transactional
    public TheatreResponse updateTheatre(Long id, TheatreRequest request) {
        Theatre theatre = findTheatreOrThrow(id);
        applyRequest(theatre, request);
        return toResponse(theatreRepository.save(theatre));
    }

    @Transactional
    public void deleteTheatre(Long id) {
        Theatre theatre = findTheatreOrThrow(id);
        theatreRepository.delete(theatre);
    }

    public Theatre findTheatreOrThrow(Long id) {
        return theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with ID: " + id));
    }

    private void applyRequest(Theatre theatre, TheatreRequest request) {
        theatre.setName(request.name().trim());
        theatre.setCity(request.city().trim());
        theatre.setAddress(request.address().trim());
        theatre.setContactNumber(request.contactNumber() == null ? null : request.contactNumber().trim());
    }

    public TheatreResponse toResponse(Theatre theatre) {
        List<ScreenResponse> screens = theatre.getScreens().stream()
                .map(s -> new ScreenResponse(
                        s.getId(),
                        theatre.getId(),
                        theatre.getName(),
                        s.getName(),
                        s.getCapacity(),
                        seatRepository.countByScreenId(s.getId()),
                        s.getCreatedAt()
                ))
                .toList();

        return new TheatreResponse(
                theatre.getId(),
                theatre.getName(),
                theatre.getCity(),
                theatre.getAddress(),
                theatre.getContactNumber(),
                screens.size(),
                screens,
                theatre.getCreatedAt()
        );
    }

    private ShowResponse toShowResponse(Show show, long availableSeats, long totalSeats) {
        return new ShowResponse(
                show.getId(),
                show.getMovie().getId(),
                show.getMovie().getTitle(),
                show.getMovie().getPosterPath(),
                show.getMovie().getCertification(),
                show.getMovie().getLanguage(),
                show.getMovie().getDurationMinutes(),
                show.getTheatre().getId(),
                show.getTheatre().getName(),
                show.getTheatre().getCity(),
                show.getTheatre().getAddress(),
                show.getScreen().getId(),
                show.getScreen().getName(),
                show.getShowDate(),
                show.getShowTime(),
                show.getFormat(),
                show.getSilverPrice(),
                show.getGoldPrice(),
                show.getBalconyPrice(),
                show.getStatus(),
                availableSeats,
                totalSeats,
                show.getCreatedAt()
        );
    }
}
