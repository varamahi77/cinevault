package com.moviebooking.controller;

import com.moviebooking.dto.request.CashPaymentRequest;
import com.moviebooking.dto.request.CashVerifyRequest;
import com.moviebooking.dto.request.UpiPaymentRequest;
import com.moviebooking.dto.response.BookingResponse;
import com.moviebooking.dto.response.UpiConfigResponse;
import com.moviebooking.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Payments", description = "Simulated UPI payments, cash at theatre reservations, and admin cash verification")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/api/payments/config")
    @Operation(summary = "Get configured UPI ID and merchant details for simulated UPI payment")
    public ResponseEntity<UpiConfigResponse> getUpiConfig() {
        return ResponseEntity.ok(paymentService.getUpiConfig());
    }

    @PostMapping("/api/payments/upi/simulate")
    @Operation(summary = "Process simulated UPI payment confirmation")
    public ResponseEntity<BookingResponse> simulateUpi(
            @Valid @RequestBody UpiPaymentRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(paymentService.simulateUpiPayment(authentication.getName(), request));
    }

    @PostMapping("/api/payments/cash")
    @Operation(summary = "Confirm booking with Cash at Theatre (generates unique confirmation number)")
    public ResponseEntity<BookingResponse> reserveCash(
            @Valid @RequestBody CashPaymentRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(paymentService.reserveWithCash(authentication.getName(), request));
    }

    @PostMapping("/api/admin/payments/{id}/verify-cash")
    @Operation(summary = "Mark pending cash payment as received at theatre (Admin)")
    public ResponseEntity<BookingResponse> verifyCash(
            @PathVariable Long id,
            @RequestBody(required = false) CashVerifyRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(paymentService.verifyCashPayment(id, authentication.getName(), request));
    }
}
