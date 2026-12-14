package com.moviebooking.service;

import com.moviebooking.dto.request.BookingRequest;
import com.moviebooking.dto.response.BookingResponse;
import com.moviebooking.entity.*;
import com.moviebooking.exception.BookingException;
import com.moviebooking.exception.UnauthorizedAccessException;
import com.moviebooking.repository.BookingRepository;
import com.moviebooking.repository.ShowSeatRepository;
import com.moviebooking.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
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
import java.util.stream.LongStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private ShowSeatRepository showSeatRepository;
    @Mock private UserRepository userRepository;
    @Mock private ShowService showService;

    @InjectMocks private BookingService bookingService;

    private User customer;
    private Show activeFutureShow;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setFullName("Priya Nair");
        customer.setEmail("priya@example.com");
        customer.setPhoneNumber("9876543210");
        customer.setRole(Role.CUSTOMER);

        Movie movie = new Movie();
        movie.setId(10L);
        movie.setTitle("Midnight Horizon");
        movie.setCertification("UA");
        movie.setLanguage("English");

        Theatre theatre = new Theatre();
        theatre.setId(20L);
        theatre.setName("CineVault Arena");
        theatre.setCity("Pune");
        theatre.setAddress("FC Road");

        Screen screen = new Screen();
        screen.setId(30L);
        screen.setName("Screen 2");

        activeFutureShow = new Show();
        activeFutureShow.setId(50L);
        activeFutureShow.setMovie(movie);
        activeFutureShow.setTheatre(theatre);
        activeFutureShow.setScreen(screen);
        activeFutureShow.setShowDate(LocalDate.now().plusDays(2));
        activeFutureShow.setShowTime(LocalTime.of(20, 0));
        activeFutureShow.setFormat("IMAX");
        activeFutureShow.setStatus(ShowStatus.ACTIVE);
    }

    @Test
    void createBooking_CalculatesTotalPriceFromShowSeats() {
        ShowSeat s1 = buildShowSeat(101L, "A1", SeatCategory.SILVER, new BigDecimal("180.00"), ShowSeatStatus.AVAILABLE);
        ShowSeat s2 = buildShowSeat(102L, "E5", SeatCategory.GOLD, new BigDecimal("280.00"), ShowSeatStatus.AVAILABLE);

        when(userRepository.findByEmailIgnoreCase("priya@example.com")).thenReturn(Optional.of(customer));
        when(showService.findShowOrThrow(50L)).thenReturn(activeFutureShow);
        when(showSeatRepository.findAllByIdInAndShowIdForUpdate(List.of(101L, 102L), 50L))
                .thenReturn(List.of(s1, s2));
        when(bookingRepository.existsByBookingCode(any())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(900L);
            return b;
        });

        BookingResponse res = bookingService.createBooking("priya@example.com", new BookingRequest(50L, List.of(101L, 102L)));

        assertEquals(900L, res.id());
        assertEquals(2, res.seatCount());
        assertEquals(new BigDecimal("460.00"), res.totalAmount());
        assertEquals(ShowSeatStatus.BOOKED, s1.getStatus());
        assertEquals(ShowSeatStatus.BOOKED, s2.getStatus());
    }

    @Test
    void createBooking_MoreThan10Seats_ThrowsBookingException() {
        List<Long> elevenSeats = LongStream.rangeClosed(1, 11).boxed().toList();
        when(userRepository.findByEmailIgnoreCase("priya@example.com")).thenReturn(Optional.of(customer));

        BookingException ex = assertThrows(
                BookingException.class,
                () -> bookingService.createBooking("priya@example.com", new BookingRequest(50L, elevenSeats))
        );
        assertTrue(ex.getMessage().contains("maximum of 10 seats"));
    }

    @Test
    void createBooking_AlreadyBookedSeat_PreventsDoubleBooking() {
        ShowSeat bookedSeat = buildShowSeat(101L, "A1", SeatCategory.SILVER, new BigDecimal("180.00"), ShowSeatStatus.BOOKED);

        when(userRepository.findByEmailIgnoreCase("priya@example.com")).thenReturn(Optional.of(customer));
        when(showService.findShowOrThrow(50L)).thenReturn(activeFutureShow);
        when(showSeatRepository.findAllByIdInAndShowIdForUpdate(List.of(101L), 50L))
                .thenReturn(List.of(bookedSeat));

        BookingException ex = assertThrows(
                BookingException.class,
                () -> bookingService.createBooking("priya@example.com", new BookingRequest(50L, List.of(101L)))
        );
        assertTrue(ex.getMessage().contains("no longer available"));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void cancelBooking_BeforeShowStarts_ReleasesSeatsAndPreservesRecord() {
        ShowSeat bookedSeat = buildShowSeat(101L, "A1", SeatCategory.SILVER, new BigDecimal("180.00"), ShowSeatStatus.BOOKED);

        Booking booking = new Booking();
        booking.setId(900L);
        booking.setBookingCode("CV-TEST1234");
        booking.setUser(customer);
        booking.setShow(activeFutureShow);
        booking.setSeatCount(1);
        booking.setTotalAmount(new BigDecimal("180.00"));
        booking.setStatus(BookingStatus.CONFIRMED);

        BookingSeat bs = new BookingSeat();
        bs.setId(1L);
        bs.setBooking(booking);
        bs.setShowSeat(bookedSeat);
        bs.setSeatCode("A1");
        bs.setCategory(SeatCategory.SILVER);
        bs.setPrice(new BigDecimal("180.00"));
        booking.setBookingSeats(List.of(bs));

        Payment payment = new Payment();
        payment.setId(300L);
        payment.setBooking(booking);
        payment.setMethod(PaymentMethod.UPI);
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setAmount(new BigDecimal("180.00"));
        booking.setPayment(payment);

        when(bookingRepository.findByIdWithDetails(900L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse res = bookingService.cancelBooking(900L, "priya@example.com", false);

        assertEquals(BookingStatus.CANCELLED, res.status());
        assertEquals(ShowSeatStatus.AVAILABLE, bookedSeat.getStatus());
        assertEquals(PaymentStatus.REFUND_RECORDED, payment.getStatus());
        verify(bookingRepository, never()).delete(any());
    }

    @Test
    void cancelBooking_DifferentCustomer_ThrowsUnauthorizedAccessException() {
        Booking booking = new Booking();
        booking.setId(900L);
        booking.setUser(customer);
        booking.setShow(activeFutureShow);

        when(bookingRepository.findByIdWithDetails(900L)).thenReturn(Optional.of(booking));

        assertThrows(
                UnauthorizedAccessException.class,
                () -> bookingService.cancelBooking(900L, "other@example.com", false)
        );
    }

    private ShowSeat buildShowSeat(Long id, String code, SeatCategory category, BigDecimal price, ShowSeatStatus status) {
        Seat seat = new Seat();
        seat.setId(id);
        seat.setRowLabel(code.substring(0, 1));
        seat.setSeatNumber(Integer.parseInt(code.substring(1)));
        seat.setSeatCode(code);
        seat.setCategory(category);
        seat.setActive(true);

        ShowSeat ss = new ShowSeat();
        ss.setId(id);
        ss.setShow(activeFutureShow);
        ss.setSeat(seat);
        ss.setCategory(category);
        ss.setPrice(price);
        ss.setStatus(status);
        return ss;
    }
}
