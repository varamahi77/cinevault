package com.moviebooking.service;

import com.moviebooking.dto.request.CashPaymentRequest;
import com.moviebooking.dto.request.CashVerifyRequest;
import com.moviebooking.dto.request.UpiPaymentRequest;
import com.moviebooking.dto.response.BookingResponse;
import com.moviebooking.entity.*;
import com.moviebooking.repository.BookingRepository;
import com.moviebooking.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private BookingService bookingService;

    @InjectMocks private PaymentService paymentService;

    private User customer;
    private Booking booking;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(paymentService, "configuredUpiId", "cinevault.tickets@upi");
        ReflectionTestUtils.setField(paymentService, "merchantName", "CineVault Cinemas");

        customer = new User();
        customer.setId(1L);
        customer.setFullName("Rohan Das");
        customer.setEmail("rohan@example.com");

        Show show = new Show();
        show.setId(11L);
        show.setShowDate(LocalDate.now().plusDays(1));
        show.setShowTime(LocalTime.of(18, 0));

        booking = new Booking();
        booking.setId(200L);
        booking.setBookingCode("CV-BOOK200");
        booking.setUser(customer);
        booking.setShow(show);
        booking.setSeatCount(2);
        booking.setTotalAmount(new BigDecimal("560.00"));
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setBookingSeats(List.of());
    }

    @Test
    void simulateUpiPayment_MarksSuccessAndConfirmsBooking() {
        when(bookingService.findBookingWithDetailsOrThrow(200L)).thenReturn(booking);
        when(bookingService.randomToken(anyInt())).thenReturn("ABCD1234EF");
        when(bookingRepository.existsByConfirmationNumber(any())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(bookingService.toResponse(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            Payment p = b.getPayment();
            return new BookingResponse(
                    b.getId(), b.getBookingCode(), b.getConfirmationNumber(),
                    1L, "Rohan Das", "rohan@example.com", "9999999999",
                    11L, 1L, "Test", null, "UA", "Hindi", "Theatre", "Delhi", "CP", "Screen 1",
                    LocalDate.now().plusDays(1), LocalTime.of(18, 0), "2D",
                    2, b.getTotalAmount(), b.getStatus(), true, List.of(),
                    new com.moviebooking.dto.response.PaymentResponse(
                            1L, b.getId(), p.getAmount(), p.getMethod(), p.getStatus(),
                            p.getTransactionReference(), p.getUpiId(), p.getConfirmationNumber(),
                            null, p.getPaidAt(), p.getCreatedAt()
                    ),
                    null, null
            );
        });

        BookingResponse res = paymentService.simulateUpiPayment("rohan@example.com", new UpiPaymentRequest(200L, true));

        assertEquals(BookingStatus.CONFIRMED, res.status());
        assertEquals(PaymentMethod.UPI, res.payment().method());
        assertEquals(PaymentStatus.SUCCESS, res.payment().status());
        assertTrue(res.payment().transactionReference().startsWith("SIM-UPI-"));
    }

    @Test
    void reserveWithCash_GeneratesUniqueConfirmationNumberAndPendingPayment() {
        when(bookingService.findBookingWithDetailsOrThrow(200L)).thenReturn(booking);
        when(bookingService.randomToken(4)).thenReturn("9K2M", "7P4Q");
        when(bookingRepository.existsByConfirmationNumber(any())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(bookingService.toResponse(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            Payment p = b.getPayment();
            return new BookingResponse(
                    b.getId(), b.getBookingCode(), b.getConfirmationNumber(),
                    1L, "Rohan Das", "rohan@example.com", "9999999999",
                    11L, 1L, "Test", null, "UA", "Hindi", "Theatre", "Delhi", "CP", "Screen 1",
                    LocalDate.now().plusDays(1), LocalTime.of(18, 0), "2D",
                    2, b.getTotalAmount(), b.getStatus(), true, List.of(),
                    new com.moviebooking.dto.response.PaymentResponse(
                            1L, b.getId(), p.getAmount(), p.getMethod(), p.getStatus(),
                            null, null, p.getConfirmationNumber(), null, null, null
                    ),
                    null, null
            );
        });

        BookingResponse res = paymentService.reserveWithCash("rohan@example.com", new CashPaymentRequest(200L));

        assertEquals(BookingStatus.CONFIRMED, res.status());
        assertEquals(PaymentMethod.CASH, res.payment().method());
        assertEquals(PaymentStatus.PENDING, res.payment().status());
        assertNotNull(res.confirmationNumber());
        assertTrue(res.confirmationNumber().startsWith("CASH-"));
    }

    @Test
    void verifyCashPayment_ByAdmin_MarksPaymentAsSuccess() {
        Payment cashPayment = new Payment();
        cashPayment.setId(55L);
        cashPayment.setBooking(booking);
        cashPayment.setAmount(new BigDecimal("560.00"));
        cashPayment.setMethod(PaymentMethod.CASH);
        cashPayment.setStatus(PaymentStatus.PENDING);
        cashPayment.setConfirmationNumber("CASH-9K2M-7P4Q");
        booking.setPayment(cashPayment);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(paymentRepository.findById(55L)).thenReturn(Optional.of(cashPayment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(bookingService.findBookingWithDetailsOrThrow(200L)).thenReturn(booking);
        when(bookingService.toResponse(booking)).thenReturn(
                new BookingResponse(
                        200L, "CV-BOOK200", "CASH-9K2M-7P4Q",
                        1L, "Rohan Das", "rohan@example.com", "9999999999",
                        11L, 1L, "Test", null, "UA", "Hindi", "Theatre", "Delhi", "CP", "Screen 1",
                        LocalDate.now().plusDays(1), LocalTime.of(18, 0), "2D",
                        2, new BigDecimal("560.00"), BookingStatus.CONFIRMED, true, List.of(),
                        new com.moviebooking.dto.response.PaymentResponse(
                                55L, 200L, new BigDecimal("560.00"), PaymentMethod.CASH, PaymentStatus.SUCCESS,
                                null, null, "CASH-9K2M-7P4Q", "admin@cinevault.com", cashPayment.getPaidAt(), null
                        ),
                        null, null
                )
        );

        BookingResponse res = paymentService.verifyCashPayment(55L, "admin@cinevault.com", new CashVerifyRequest("CASH-9K2M-7P4Q"));

        assertEquals(PaymentStatus.SUCCESS, cashPayment.getStatus());
        assertEquals("admin@cinevault.com", cashPayment.getVerifiedByAdminEmail());
        assertEquals(PaymentStatus.SUCCESS, res.payment().status());
    }
}
