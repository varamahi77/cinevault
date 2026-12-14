package com.moviebooking.service;

import com.moviebooking.dto.request.ShowRequest;
import com.moviebooking.dto.response.ShowResponse;
import com.moviebooking.dto.response.ShowSeatResponse;
import com.moviebooking.entity.*;
import com.moviebooking.exception.BookingException;
import com.moviebooking.exception.DuplicateResourceException;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.repository.SeatRepository;
import com.moviebooking.repository.ShowRepository;
import com.moviebooking.repository.ShowSeatRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ShowService {

    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final SeatRepository seatRepository;
    private final MovieService movieService;
    private final TheatreService theatreService;
    private final ScreenService screenService;

    public ShowService(
            ShowRepository showRepository,
            ShowSeatRepository showSeatRepository,
            SeatRepository seatRepository,
            MovieService movieService,
            TheatreService theatreService,
            ScreenService screenService
    ) {
        this.showRepository = showRepository;
        this.showSeatRepository = showSeatRepository;
        this.seatRepository = seatRepository;
        this.movieService = movieService;
        this.theatreService = theatreService;
        this.screenService = screenService;
    }

    @Transactional(readOnly = true)
    public List<ShowResponse> getAllShows() {
        return showRepository.findAllByOrderByShowDateAscShowTimeAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ShowResponse> getShowsByMovie(Long movieId, LocalDate date) {
        movieService.findMovieOrThrow(movieId);
        List<Show> shows = (date != null)
                ? showRepository.findActiveShowsByMovie(movieId, ShowStatus.ACTIVE, date)
                : showRepository.findUpcomingActiveShowsByMovie(movieId, ShowStatus.ACTIVE, LocalDate.now(), LocalTime.now());
        return shows.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ShowResponse getShowById(Long id) {
        return toResponse(findShowOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<ShowSeatResponse> getShowSeats(Long showId) {
        findShowOrThrow(showId);
        return showSeatRepository.findByShowIdOrdered(showId).stream()
                .map(ss -> new ShowSeatResponse(
                        ss.getId(),
                        ss.getShow().getId(),
                        ss.getSeat().getId(),
                        ss.getSeat().getRowLabel(),
                        ss.getSeat().getSeatNumber(),
                        ss.getSeat().getSeatCode(),
                        ss.getCategory(),
                        ss.getPrice(),
                        ss.getStatus()
                ))
                .toList();
    }

    @Transactional
    public ShowResponse createShow(ShowRequest request) {
        validatePriceOrdering(request.silverPrice(), request.goldPrice(), request.balconyPrice());

        Movie movie = movieService.findMovieOrThrow(request.movieId());
        Theatre theatre = theatreService.findTheatreOrThrow(request.theatreId());
        Screen screen = screenService.findScreenOrThrow(request.screenId());

        if (!screen.getTheatre().getId().equals(theatre.getId())) {
            throw new BookingException("Selected screen does not belong to the selected theatre.");
        }

        if (LocalDateTime.of(request.showDate(), request.showTime()).isBefore(LocalDateTime.now())) {
            throw new BookingException("Show date and time must be in the future.");
        }

        if (showRepository.existsByScreenIdAndShowDateAndShowTimeAndStatus(
                screen.getId(), request.showDate(), request.showTime(), ShowStatus.ACTIVE)) {
            throw new DuplicateResourceException("An active show already exists on this screen at the selected date and time.");
        }

        List<Seat> screenSeats = seatRepository.findByScreenIdOrderByRowLabelAscSeatNumberAsc(screen.getId());
        if (screenSeats.isEmpty()) {
            throw new BookingException("Please configure seats for screen '" + screen.getName() + "' before scheduling a show.");
        }

        Show show = new Show();
        show.setMovie(movie);
        show.setTheatre(theatre);
        show.setScreen(screen);
        show.setShowDate(request.showDate());
        show.setShowTime(request.showTime());
        show.setFormat(request.format().trim().toUpperCase());
        show.setSilverPrice(request.silverPrice());
        show.setGoldPrice(request.goldPrice());
        show.setBalconyPrice(request.balconyPrice());
        show.setStatus(request.status() != null ? request.status() : ShowStatus.ACTIVE);

        Show savedShow = showRepository.save(show);

        List<ShowSeat> showSeats = new ArrayList<>(screenSeats.size());
        for (Seat seat : screenSeats) {
            ShowSeat ss = new ShowSeat();
            ss.setShow(savedShow);
            ss.setSeat(seat);
            ss.setCategory(seat.getCategory());
            ss.setPrice(priceForCategory(seat.getCategory(), savedShow));
            ss.setStatus(seat.isActive() ? ShowSeatStatus.AVAILABLE : ShowSeatStatus.DISABLED);
            showSeats.add(ss);
        }
        showSeatRepository.saveAll(showSeats);

        return toResponse(savedShow);
    }

    @Transactional
    public ShowResponse updateShow(Long id, ShowRequest request) {
        validatePriceOrdering(request.silverPrice(), request.goldPrice(), request.balconyPrice());
        Show show = findShowOrThrow(id);

        Movie movie = movieService.findMovieOrThrow(request.movieId());
        Theatre theatre = theatreService.findTheatreOrThrow(request.theatreId());
        Screen screen = screenService.findScreenOrThrow(request.screenId());

        if (!screen.getTheatre().getId().equals(theatre.getId())) {
            throw new BookingException("Selected screen does not belong to the selected theatre.");
        }

        show.setMovie(movie);
        show.setTheatre(theatre);
        show.setScreen(screen);
        show.setShowDate(request.showDate());
        show.setShowTime(request.showTime());
        show.setFormat(request.format().trim().toUpperCase());
        show.setSilverPrice(request.silverPrice());
        show.setGoldPrice(request.goldPrice());
        show.setBalconyPrice(request.balconyPrice());
        if (request.status() != null) {
            show.setStatus(request.status());
        }

        Show updated = showRepository.save(show);

        List<ShowSeat> seats = showSeatRepository.findByShowIdOrdered(updated.getId());
        for (ShowSeat ss : seats) {
            if (ss.getStatus() == ShowSeatStatus.AVAILABLE) {
                ss.setPrice(priceForCategory(ss.getCategory(), updated));
            }
        }
        showSeatRepository.saveAll(seats);

        return toResponse(updated);
    }

    @Transactional
    public void cancelOrDeleteShow(Long id) {
        Show show = findShowOrThrow(id);
        show.setStatus(ShowStatus.CANCELLED);
        showRepository.save(show);
    }

    public Show findShowOrThrow(Long id) {
        return showRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with ID: " + id));
    }

    private void validatePriceOrdering(BigDecimal silver, BigDecimal gold, BigDecimal balcony) {
        if (silver == null || gold == null || balcony == null) {
            throw new BookingException("Silver, Gold, and Balcony prices are all required.");
        }
        if (silver.compareTo(gold) >= 0 || gold.compareTo(balcony) >= 0) {
            throw new BookingException("Ticket prices must strictly follow Silver < Gold < Balcony.");
        }
    }

    private BigDecimal priceForCategory(SeatCategory category, Show show) {
        return switch (category) {
            case SILVER -> show.getSilverPrice();
            case GOLD -> show.getGoldPrice();
            case BALCONY -> show.getBalconyPrice();
        };
    }

    public ShowResponse toResponse(Show show) {
        long available = showSeatRepository.countByShowIdAndStatus(show.getId(), ShowSeatStatus.AVAILABLE);
        long total = showSeatRepository.countByShowId(show.getId());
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
                available,
                total,
                show.getCreatedAt()
        );
    }
}
