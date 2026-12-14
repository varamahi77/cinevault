package com.moviebooking.service;

import com.moviebooking.dto.response.AdminDashboardResponse;
import com.moviebooking.dto.response.BookingResponse;
import com.moviebooking.dto.response.UserResponse;
import com.moviebooking.entity.*;
import com.moviebooking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;
    private final ScreenRepository screenRepository;
    private final ShowRepository showRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final BookingService bookingService;
    private final AuthService authService;

    public AdminService(
            UserRepository userRepository,
            MovieRepository movieRepository,
            TheatreRepository theatreRepository,
            ScreenRepository screenRepository,
            ShowRepository showRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            BookingService bookingService,
            AuthService authService
    ) {
        this.userRepository = userRepository;
        this.movieRepository = movieRepository;
        this.theatreRepository = theatreRepository;
        this.screenRepository = screenRepository;
        this.showRepository = showRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.bookingService = bookingService;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardStats() {
        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);
        long totalMovies = movieRepository.count();
        long totalTheatres = theatreRepository.count();
        long totalScreens = screenRepository.count();
        long totalShows = showRepository.count();
        long totalBookings = bookingRepository.count();
        long confirmedBookings = bookingRepository.countByStatus(BookingStatus.CONFIRMED);
        long cancelledBookings = bookingRepository.countByStatus(BookingStatus.CANCELLED);
        BigDecimal totalRevenue = paymentRepository.sumAmountByStatus(PaymentStatus.SUCCESS);
        long pendingCashPayments = paymentRepository.countByMethodAndStatus(PaymentMethod.CASH, PaymentStatus.PENDING);

        return new AdminDashboardResponse(
                totalCustomers,
                totalMovies,
                totalTheatres,
                totalScreens,
                totalShows,
                totalBookings,
                confirmedBookings,
                cancelledBookings,
                totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
                pendingCashPayments
        );
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings(String query, String statusFilter) {
        List<Booking> bookings = bookingRepository.findAllWithDetails();
        String q = (query == null || query.isBlank()) ? null : query.trim().toLowerCase();
        String sf = (statusFilter == null || statusFilter.isBlank()) ? null : statusFilter.trim().toUpperCase();

        return bookings.stream()
                .filter(b -> {
                    if (sf != null && !"ALL".equals(sf)) {
                        if (!b.getStatus().name().equals(sf)) {
                            return false;
                        }
                    }
                    if (q != null) {
                        boolean matchId = String.valueOf(b.getId()).equals(q);
                        boolean matchCode = b.getBookingCode() != null && b.getBookingCode().toLowerCase().contains(q);
                        boolean matchConf = b.getConfirmationNumber() != null && b.getConfirmationNumber().toLowerCase().contains(q);
                        boolean matchCustomer = b.getUser().getFullName().toLowerCase().contains(q)
                                || b.getUser().getEmail().toLowerCase().contains(q);
                        boolean matchMovie = b.getShow().getMovie().getTitle().toLowerCase().contains(q);
                        return matchId || matchCode || matchConf || matchCustomer || matchMovie;
                    }
                    return true;
                })
                .map(bookingService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllCustomers() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER).stream()
                .map(authService::toUserResponse)
                .toList();
    }
}
