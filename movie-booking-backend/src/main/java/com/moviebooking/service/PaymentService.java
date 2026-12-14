package com.moviebooking.service;

import com.moviebooking.dto.request.CashPaymentRequest;
import com.moviebooking.dto.request.CashVerifyRequest;
import com.moviebooking.dto.request.UpiPaymentRequest;
import com.moviebooking.dto.response.BookingResponse;
import com.moviebooking.dto.response.UpiConfigResponse;
import com.moviebooking.entity.*;
import com.moviebooking.exception.BookingException;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.exception.UnauthorizedAccessException;
import com.moviebooking.repository.BookingRepository;
import com.moviebooking.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;

    @Value("${app.upi.id:cinevault.tickets@upi}")
    private String configuredUpiId;

    @Value("${app.upi.merchant-name:CineVault Cinemas}")
    private String merchantName;

    public PaymentService(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository,
            BookingService bookingService
    ) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.bookingService = bookingService;
    }

    public UpiConfigResponse getUpiConfig() {
        return new UpiConfigResponse(
                configuredUpiId,
                merchantName,
                "Simulated UPI Demonstration: No real financial transaction is processed."
        );
    }

    @Transactional
    public BookingResponse simulateUpiPayment(String userEmail, UpiPaymentRequest request) {
        Booking booking = bookingService.findBookingWithDetailsOrThrow(request.bookingId());
        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new UnauthorizedAccessException("You cannot pay for another customer's booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("Cannot pay for a cancelled booking.");
        }
        if (!request.simulatedConfirmed()) {
            throw new BookingException("Please confirm the simulated UPI payment to proceed.");
        }
        if (booking.getPayment() != null && booking.getPayment().getStatus() == PaymentStatus.SUCCESS) {
            throw new BookingException("This booking has already been paid.");
        }

        String confirmationNumber = booking.getConfirmationNumber();
        if (confirmationNumber == null || confirmationNumber.isBlank()) {
            confirmationNumber = generateUniqueConfirmationNumber("UPI");
            booking.setConfirmationNumber(confirmationNumber);
        }

        Payment payment = booking.getPayment() != null ? booking.getPayment() : new Payment();
        payment.setBooking(booking);
        payment.setAmount(booking.getTotalAmount());
        payment.setMethod(PaymentMethod.UPI);
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setUpiId(configuredUpiId);
        payment.setTransactionReference("SIM-UPI-" + bookingService.randomToken(10));
        payment.setConfirmationNumber(confirmationNumber);
        payment.setPaidAt(LocalDateTime.now());

        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setPayment(payment);

        paymentRepository.save(payment);
        Booking saved = bookingRepository.save(booking);
        return bookingService.toResponse(saved);
    }

    @Transactional
    public BookingResponse reserveWithCash(String userEmail, CashPaymentRequest request) {
        Booking booking = bookingService.findBookingWithDetailsOrThrow(request.bookingId());
        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new UnauthorizedAccessException("You cannot confirm another customer's booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("Cannot reserve a cancelled booking.");
        }
        if (booking.getPayment() != null && booking.getPayment().getStatus() == PaymentStatus.SUCCESS) {
            throw new BookingException("Payment has already been completed for this booking.");
        }

        String confirmationNumber = generateUniqueConfirmationNumber("CASH");
        booking.setConfirmationNumber(confirmationNumber);
        booking.setStatus(BookingStatus.CONFIRMED);

        Payment payment = booking.getPayment() != null ? booking.getPayment() : new Payment();
        payment.setBooking(booking);
        payment.setAmount(booking.getTotalAmount());
        payment.setMethod(PaymentMethod.CASH);
        payment.setStatus(PaymentStatus.PENDING);
        payment.setConfirmationNumber(confirmationNumber);

        booking.setPayment(payment);

        paymentRepository.save(payment);
        Booking saved = bookingRepository.save(booking);
        return bookingService.toResponse(saved);
    }

    @Transactional
    public BookingResponse verifyCashPayment(Long paymentId, String adminEmail, CashVerifyRequest request) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found with ID: " + paymentId));

        if (payment.getMethod() != PaymentMethod.CASH) {
            throw new BookingException("Only CASH payments require theatre cash verification.");
        }
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            throw new BookingException("This cash payment has already been marked as received.");
        }
        if (payment.getBooking().getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("Cannot mark cash as received for a cancelled booking.");
        }
        if (request != null && request.confirmationNumber() != null && !request.confirmationNumber().isBlank()) {
            if (!request.confirmationNumber().trim().equalsIgnoreCase(payment.getConfirmationNumber())) {
                throw new BookingException("Confirmation number does not match this booking.");
            }
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        payment.setVerifiedByAdminEmail(adminEmail);
        paymentRepository.save(payment);

        Booking booking = bookingService.findBookingWithDetailsOrThrow(payment.getBooking().getId());
        return bookingService.toResponse(booking);
    }

    private String generateUniqueConfirmationNumber(String prefix) {
        String code;
        do {
            code = prefix + "-" + bookingService.randomToken(4) + "-" + bookingService.randomToken(4);
        } while (bookingRepository.existsByConfirmationNumber(code));
        return code;
    }
}
