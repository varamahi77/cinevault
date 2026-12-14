package com.moviebooking.service;

import com.moviebooking.dto.request.MovieRequest;
import com.moviebooking.dto.request.ShowRequest;
import com.moviebooking.dto.request.TheatreRequest;
import com.moviebooking.dto.response.MovieResponse;
import com.moviebooking.dto.response.ShowResponse;
import com.moviebooking.dto.response.ShowSeatResponse;
import com.moviebooking.dto.response.TheatreResponse;
import com.moviebooking.entity.*;
import com.moviebooking.exception.BookingException;
import com.moviebooking.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MovieTheatreShowServiceTest {

    @Mock private MovieRepository movieRepository;
    @Mock private TheatreRepository theatreRepository;
    @Mock private SeatRepository seatRepository;
    @Mock private ShowRepository showRepository;
    @Mock private ShowSeatRepository showSeatRepository;
    @Mock private ScreenService screenService;

    @InjectMocks private MovieService movieService;

    @Test
    void createMovie_Success() {
        MovieRequest req = new MovieRequest(
                "Interstellar Horizon",
                "Sci-fi epic across galaxies.",
                "English",
                "Sci-Fi",
                169,
                "UA",
                new BigDecimal("8.9"),
                LocalDate.now().plusDays(5),
                MovieStatus.NOW_SHOWING,
                true,
                true
        );

        when(movieRepository.save(any(Movie.class))).thenAnswer(inv -> {
            Movie m = inv.getArgument(0);
            m.setId(10L);
            return m;
        });

        MovieResponse res = movieService.createMovie(req);
        assertEquals(10L, res.id());
        assertEquals("Interstellar Horizon", res.title());
        assertEquals(new BigDecimal("8.9"), res.rating());
    }

    @Test
    void createTheatre_Success() {
        TheatreService theatreService = new TheatreService(theatreRepository, seatRepository, showRepository, showSeatRepository, movieService);
        TheatreRequest req = new TheatreRequest("CineVault Grand IMAX", "Bengaluru", "MG Road", "080-12345678");

        when(theatreRepository.save(any(Theatre.class))).thenAnswer(inv -> {
            Theatre t = inv.getArgument(0);
            t.setId(3L);
            return t;
        });

        TheatreResponse res = theatreService.createTheatre(req);
        assertEquals(3L, res.id());
        assertEquals("CineVault Grand IMAX", res.name());
        assertEquals("Bengaluru", res.city());
    }

    @Test
    void createShow_EnforcesPriceOrderingAndGeneratesShowSeats() {
        MovieService mService = mock(MovieService.class);
        TheatreService tService = mock(TheatreService.class);
        ShowService showService = new ShowService(showRepository, showSeatRepository, seatRepository, mService, tService, screenService);

        Movie movie = new Movie();
        movie.setId(1L);
        movie.setTitle("Test Film");
        movie.setCertification("UA");
        movie.setLanguage("Hindi");
        movie.setDurationMinutes(140);

        Theatre theatre = new Theatre();
        theatre.setId(2L);
        theatre.setName("Grand Multiplex");
        theatre.setCity("Mumbai");
        theatre.setAddress("Bandra West");

        Screen screen = new Screen();
        screen.setId(5L);
        screen.setName("Audi 1");
        screen.setTheatre(theatre);

        Seat silverSeat = new Seat();
        silverSeat.setId(101L);
        silverSeat.setRowLabel("A");
        silverSeat.setSeatNumber(1);
        silverSeat.setSeatCode("A1");
        silverSeat.setCategory(SeatCategory.SILVER);
        silverSeat.setActive(true);

        Seat balconySeat = new Seat();
        balconySeat.setId(102L);
        balconySeat.setRowLabel("K");
        balconySeat.setSeatNumber(1);
        balconySeat.setSeatCode("K1");
        balconySeat.setCategory(SeatCategory.BALCONY);
        balconySeat.setActive(true);

        ShowRequest badPriceReq = new ShowRequest(
                1L, 2L, 5L,
                LocalDate.now().plusDays(1),
                LocalTime.of(19, 30),
                "IMAX",
                new BigDecimal("300"),
                new BigDecimal("250"), // Invalid: Gold < Silver
                new BigDecimal("500"),
                ShowStatus.ACTIVE
        );

        assertThrows(BookingException.class, () -> showService.createShow(badPriceReq));

        ShowRequest validReq = new ShowRequest(
                1L, 2L, 5L,
                LocalDate.now().plusDays(1),
                LocalTime.of(19, 30),
                "IMAX",
                new BigDecimal("180"),
                new BigDecimal("280"),
                new BigDecimal("450"),
                ShowStatus.ACTIVE
        );

        when(mService.findMovieOrThrow(1L)).thenReturn(movie);
        when(tService.findTheatreOrThrow(2L)).thenReturn(theatre);
        when(screenService.findScreenOrThrow(5L)).thenReturn(screen);
        when(showRepository.existsByScreenIdAndShowDateAndShowTimeAndStatus(any(), any(), any(), any())).thenReturn(false);
        when(seatRepository.findByScreenIdOrderByRowLabelAscSeatNumberAsc(5L)).thenReturn(List.of(silverSeat, balconySeat));
        when(showRepository.save(any(Show.class))).thenAnswer(inv -> {
            Show s = inv.getArgument(0);
            s.setId(77L);
            return s;
        });
        when(showSeatRepository.countByShowIdAndStatus(77L, ShowSeatStatus.AVAILABLE)).thenReturn(2L);
        when(showSeatRepository.countByShowId(77L)).thenReturn(2L);

        ShowResponse res = showService.createShow(validReq);
        assertEquals(77L, res.id());
        verify(showSeatRepository).saveAll(argThat(iterable -> {
            List<?> list = (List<?>) iterable;
            return list.size() == 2;
        }));
    }

    @Test
    void getShowSeats_ReturnsShowSpecificSeatAvailability() {
        MovieService mService = mock(MovieService.class);
        TheatreService tService = mock(TheatreService.class);
        ShowService showService = new ShowService(showRepository, showSeatRepository, seatRepository, mService, tService, screenService);

        Show show = new Show();
        show.setId(77L);

        Seat seat = new Seat();
        seat.setId(101L);
        seat.setRowLabel("A");
        seat.setSeatNumber(1);
        seat.setSeatCode("A1");

        ShowSeat ss = new ShowSeat();
        ss.setId(500L);
        ss.setShow(show);
        ss.setSeat(seat);
        ss.setCategory(SeatCategory.SILVER);
        ss.setPrice(new BigDecimal("180.00"));
        ss.setStatus(ShowSeatStatus.AVAILABLE);

        when(showRepository.findById(77L)).thenReturn(Optional.of(show));
        when(showSeatRepository.findByShowIdOrdered(77L)).thenReturn(List.of(ss));

        List<ShowSeatResponse> seats = showService.getShowSeats(77L);
        assertEquals(1, seats.size());
        assertEquals("A1", seats.get(0).seatCode());
        assertEquals(ShowSeatStatus.AVAILABLE, seats.get(0).status());
    }
}
