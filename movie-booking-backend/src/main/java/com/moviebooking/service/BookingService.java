package com.moviebooking.service;

import com.moviebooking.dto.request.BookingRequest;
import com.moviebooking.dto.response.BookingResponse;
import com.moviebooking.dto.response.BookingSeatResponse;
import com.moviebooking.dto.response.PaymentResponse;
import com.moviebooking.entity.*;
import com.moviebooking.exception.BookingException;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.exception.UnauthorizedAccessException;
import com.moviebooking.repository.BookingRepository;
import com.moviebooking.repository.ShowSeatRepository;
import com.moviebooking.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class BookingService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final ShowSeatRepository showSeatRepository;
    private final UserRepository userRepository;
    private final ShowService showService;

    public BookingService(
            BookingRepository bookingRepository,
            ShowSeatRepository showSeatRepository,
            UserRepository userRepository,
            ShowService showService
    ) {
        this.bookingRepository = bookingRepository;
        this.showSeatRepository = showSeatRepository;
        this.userRepository = userRepository;
        this.showService = showService;
    }

    @Transactional
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated customer not found."));

        if (request.showSeatIds() == null || request.showSeatIds().isEmpty()) {
            throw new BookingException("Please select at least 1 seat.");
        }

        Set<Long> uniqueIds = new LinkedHashSet<>(request.showSeatIds());
        if (uniqueIds.size() != request.showSeatIds().size()) {
            throw new BookingException("Duplicate seats cannot be selected in the same booking.");
        }
        if (uniqueIds.size() > 10) {
            throw new BookingException("You can book a maximum of 10 seats per booking.");
        }

        Show show = showService.findShowOrThrow(request.showId());
        if (show.getStatus() != ShowStatus.ACTIVE) {
            throw new BookingException("This show is no longer active.");
        }
        LocalDateTime showStart = LocalDateTime.of(show.getShowDate(), show.getShowTime());
        if (!showStart.isAfter(LocalDateTime.now())) {
            throw new BookingException("Booking is closed because this show has already started.");
        }

        List<Long> requestedIds = new ArrayList<>(uniqueIds);
        List<ShowSeat> lockedSeats = showSeatRepository.findAllByIdInAndShowIdForUpdate(requestedIds, show.getId());
        if (lockedSeats.size() != requestedIds.size()) {
            throw new BookingException("One or more selected seats do not belong to the selected show.");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (ShowSeat ss : lockedSeats) {
            if (ss.getStatus() != ShowSeatStatus.AVAILABLE) {
                throw new BookingException("Seat " + ss.getSeat().getSeatCode() + " is no longer available.");
            }
            totalAmount = totalAmount.add(ss.getPrice());
        }

        Booking booking = new Booking();
        booking.setBookingCode(generateUniqueBookingCode());
        booking.setUser(user);
        booking.setShow(show);
        booking.setSeatCount(lockedSeats.size());
        booking.setTotalAmount(totalAmount);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);

        List<BookingSeat> bookingSeats = new ArrayList<>(lockedSeats.size());
        for (ShowSeat ss : lockedSeats) {
            ss.setStatus(ShowSeatStatus.BOOKED);

            BookingSeat bs = new BookingSeat();
            bs.setBooking(booking);
            bs.setShowSeat(ss);
            bs.setSeatCode(ss.getSeat().getSeatCode());
            bs.setCategory(ss.getCategory());
            bs.setPrice(ss.getPrice());
            bookingSeats.add(bs);
        }
        booking.setBookingSeats(bookingSeats);

        showSeatRepository.saveAll(lockedSeats);
        Booking saved = bookingRepository.save(booking);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
        return bookingRepository.findByUserIdWithDetails(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, String userEmail, boolean isAdmin) {
        Booking booking = findBookingWithDetailsOrThrow(id);
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new UnauthorizedAccessException("You are not authorized to view this booking.");
        }
        return toResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String userEmail, boolean isAdmin) {
        Booking booking = findBookingWithDetailsOrThrow(id);
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new UnauthorizedAccessException("You cannot cancel another customer's booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("This booking is already cancelled.");
        }

        Show show = booking.getShow();
        LocalDateTime showStart = LocalDateTime.of(show.getShowDate(), show.getShowTime());
        if (!showStart.isAfter(LocalDateTime.now())) {
            throw new BookingException("Bookings cannot be cancelled after the show has started.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());

        List<ShowSeat> seatsToRelease = new ArrayList<>();
        for (BookingSeat bs : booking.getBookingSeats()) {
            ShowSeat ss = bs.getShowSeat();
            ss.setStatus(ss.getSeat().isActive() ? ShowSeatStatus.AVAILABLE : ShowSeatStatus.DISABLED);
            seatsToRelease.add(ss);
        }
        showSeatRepository.saveAll(seatsToRelease);

        Payment payment = booking.getPayment();
        if (payment != null) {
            if (payment.getStatus() == PaymentStatus.SUCCESS) {
                payment.setStatus(PaymentStatus.REFUND_RECORDED);
            } else if (payment.getStatus() == PaymentStatus.PENDING) {
                payment.setStatus(PaymentStatus.FAILED);
            }
        }

        return toResponse(bookingRepository.save(booking));
    }

    public Booking findBookingWithDetailsOrThrow(Long id) {
        return bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
    }

    private String generateUniqueBookingCode() {
        String code;
        do {
            code = "CV-" + randomToken(8);
        } while (bookingRepository.existsByBookingCode(code));
        return code;
    }

    public String randomToken(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        return sb.toString();
    }

    public BookingResponse toResponse(Booking booking) {
        Show show = booking.getShow();
        LocalDateTime showStart = LocalDateTime.of(show.getShowDate(), show.getShowTime());
        boolean cancellable = booking.getStatus() != BookingStatus.CANCELLED && showStart.isAfter(LocalDateTime.now());

        List<BookingSeatResponse> seatResponses = booking.getBookingSeats().stream()
                .map(bs -> new BookingSeatResponse(
                        bs.getId(),
                        bs.getShowSeat().getId(),
                        bs.getSeatCode(),
                        bs.getCategory(),
                        bs.getPrice()
                ))
                .toList();

        PaymentResponse paymentResponse = null;
        if (booking.getPayment() != null) {
            Payment p = booking.getPayment();
            paymentResponse = new PaymentResponse(
                    p.getId(),
                    booking.getId(),
                    p.getAmount(),
                    p.getMethod(),
                    p.getStatus(),
                    p.getTransactionReference(),
                    p.getUpiId(),
                    p.getConfirmationNumber(),
                    p.getVerifiedByAdminEmail(),
                    p.getPaidAt(),
                    p.getCreatedAt()
            );
        }

        return new BookingResponse(
                booking.getId(),
                booking.getBookingCode(),
                booking.getConfirmationNumber(),
                booking.getUser().getId(),
                booking.getUser().getFullName(),
                booking.getUser().getEmail(),
                booking.getUser().getPhoneNumber(),
                show.getId(),
                show.getMovie().getId(),
                show.getMovie().getTitle(),
                show.getMovie().getPosterPath(),
                show.getMovie().getCertification(),
                show.getMovie().getLanguage(),
                show.getTheatre().getName(),
                show.getTheatre().getCity(),
                show.getTheatre().getAddress(),
                show.getScreen().getName(),
                show.getShowDate(),
                show.getShowTime(),
                show.getFormat(),
                booking.getSeatCount(),
                booking.getTotalAmount(),
                booking.getStatus(),
                cancellable,
                seatResponses,
                paymentResponse,
                booking.getCreatedAt(),
                booking.getCancelledAt()
        );
    }
}
