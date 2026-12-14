# CineVault — Movie Ticket Booking System

A full-stack Movie Ticket Booking System built strictly with **Java 21, Spring Boot 3, Spring Security (Session + BCrypt), Spring Data JPA, PostgreSQL 16 Alpine**, and a **React 19 + TypeScript + Vite + Tailwind CSS + Axios + React Router DOM** frontend.

---

## Project Folder Structure

```
.
├── docker-compose.yml
├── .env.example
├── README.md
├── movie-booking-backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/moviebooking/
│       │   │   ├── MovieBookingApplication.java
│       │   │   ├── config/          (SecurityConfig, CorsConfig, OpenApiConfig, WebMvcConfig, AdminBootstrapConfig)
│       │   │   ├── controller/      (Auth, Movie, Theatre, Screen, Seat, Show, Booking, Payment, Admin)
│       │   │   ├── dto/request/     (Jakarta validated request records)
│       │   │   ├── dto/response/    (Clean response records without password hashes)
│       │   │   ├── entity/          (User, Movie, Theatre, Screen, Seat, Show, ShowSeat, Booking, BookingSeat, Payment + enums)
│       │   │   ├── exception/       (GlobalExceptionHandler, ResourceNotFoundException, DuplicateResourceException, BookingException, UnauthorizedAccessException)
│       │   │   ├── repository/      (Spring Data JPA repositories with PESSIMISTIC_WRITE seat locking)
│       │   │   ├── security/        (CustomUserDetailsService)
│       │   │   └── service/         (Business logic, transactional booking, payment, and admin analytics)
│       │   └── resources/application.properties
│       └── test/java/com/moviebooking/service/
│           ├── AuthServiceTest.java
│           ├── MovieTheatreShowServiceTest.java
│           ├── BookingServiceTest.java
│           └── PaymentServiceTest.java
└── movie-booking-frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── index.html
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── admin/           (AdminLayout, AdminDashboard, ManageMovies, ManageTheatres, ManageScreens, ManageSeats, ManageShows, ManageBookings)
        ├── components/      (Navbar, Footer, MovieCard, MovieGrid, MoviePoster, TheatreCard, ShowtimeButton, Seat, SeatLegend, UpiQrCode, ProtectedRoute, AdminRoute, LoadingSpinner)
        ├── hooks/           (useAuth, useToast)
        ├── pages/           (HomePage, MoviesPage, MovieDetailsPage, TheatreSelectionPage, SeatSelectionPage, PaymentPage, BookingConfirmationPage, MyBookingsPage, LoginPage, RegisterPage, ProfilePage)
        ├── services/        (api, authService, movieService, theatreService, showService, bookingService, paymentService, adminService)
        ├── types/           (TypeScript domain interfaces)
        ├── utils/           (INR formatting, date/time helpers, error parsing)
        ├── App.tsx
        ├── index.css
        └── main.tsx
```

---

## Key Features Implemented

- **Session-Based Security & Roles**: Customer registration with BCrypt hashing, HTTP session login/logout (`CINEVAULT_SESSION`), and strict role separation (`CUSTOMER` vs. `ADMIN`). Initial `ADMIN` account is bootstrapped exclusively from environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`).
- **Empty Initial Business Database**: No hardcoded or sample movies, theatres, shows, or bookings. Admins create movies, upload posters (stored on persistent Docker volume), manage theatres/screens/seats, and manually link movies to theatres/screens.
- **Show-Specific Seat Inventory & Locking**: Every `Show` generates independent `ShowSeat` rows with a database unique constraint on `(show_id, seat_id)` and `PESSIMISTIC_WRITE` row locking during booking to prevent double booking.
- **1–10 Seat Limit & Price Enforcement**: Category pricing enforces `Silver < Gold < Balcony` in INR (₹), and totals are always computed server-side.
- **Simulated UPI & Cash at Theatre**:
  - **UPI (Simulated)**: Displays configured UPI ID and QR matrix with explicit demonstration notice; marks payment `SUCCESS` only upon confirmation.
  - **Cash at Theatre**: Generates a unique, unpredictable confirmation number (`CASH-XXXX-XXXX`) with `PENDING` payment status until verified by an administrator.
- **Cancellation & Seat Release**: Customers can cancel eligible bookings before show start time, releasing seats back to `AVAILABLE` while preserving booking/payment history.
- **OpenAPI 3.0 & Swagger UI**: Interactive REST API documentation available at `/swagger-ui.html`.

---

## Environment Variables

Copy `.env.example` to `.env` and set secure values for `DB_PASSWORD` and `ADMIN_PASSWORD` before starting with Docker:

| Variable | Purpose | Default / Example |
| :--- | :--- | :--- |
| `DB_HOST` | PostgreSQL hostname | `postgres` (Docker) / `localhost` (local) |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `movie_booking_db` |
| `DB_USERNAME` | Database user | `cinevault_user` |
| `DB_PASSWORD` | Database password | *(required)* |
| `ADMIN_EMAIL` | Initial admin email | `admin@cinevault.local` |
| `ADMIN_PASSWORD` | Initial admin password | *(required)* |
| `ADMIN_FULL_NAME` | Initial admin name | `CineVault Administrator` |
| `ADMIN_PHONE` | Initial admin phone | `9999999999` |
| `APP_UPI_ID` | Simulated UPI ID | `cinevault.tickets@upi` |
| `APP_UPI_MERCHANT` | Merchant display name | `CineVault Cinemas` |
| `CORS_ALLOWED_ORIGINS` | Allowed browser origins | `http://localhost:3000,http://localhost:5173` |
| `UPLOAD_DIR` | Poster upload directory | `/app/uploads/posters` |

---

## Running with Docker Compose (Recommended)

```bash
cp .env.example .env
# Edit .env and set DB_PASSWORD and ADMIN_PASSWORD
docker compose up --build
```

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080`
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`

---

## Running Locally (Without Docker)

### 1. Start PostgreSQL 16
Ensure a PostgreSQL 16 database exists (e.g., `movie_booking_db`) and export `DB_HOST=localhost`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `UPLOAD_DIR=./uploads/posters`.

### 2. Run Spring Boot Backend
```bash
cd movie-booking-backend
mvn spring-boot:run
```

### 3. Run Backend Tests (JUnit 5 & Mockito)
```bash
cd movie-booking-backend
mvn test
```

### 4. Run React Frontend
```bash
cd movie-booking-frontend
npm install
npm run dev
```

---

## REST API Summary

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Movies**: `GET /api/movies`, `GET /api/movies/{id}`, `POST /api/admin/movies`, `PUT /api/admin/movies/{id}`, `DELETE /api/admin/movies/{id}`, `POST /api/admin/movies/{id}/poster`
- **Theatres & Screens**: `GET /api/theatres`, `GET /api/movies/{movieId}/theatres`, `POST /api/admin/theatres`, `PUT /api/admin/theatres/{id}`, `DELETE /api/admin/theatres/{id}`, `POST /api/admin/theatres/{theatreId}/screens`, `POST /api/admin/screens/{screenId}/seats`
- **Shows & Seats**: `GET /api/movies/{movieId}/shows`, `GET /api/shows/{showId}/seats`, `POST /api/admin/shows`, `PUT /api/admin/shows/{id}`, `DELETE /api/admin/shows/{id}`
- **Bookings & Payments**: `POST /api/bookings`, `GET /api/bookings/my-bookings`, `GET /api/bookings/{id}`, `POST /api/bookings/{id}/cancel`, `GET /api/payments/config`, `POST /api/payments/upi/simulate`, `POST /api/payments/cash`, `POST /api/admin/payments/{id}/verify-cash`
- **Admin**: `GET /api/admin/dashboard`, `GET /api/admin/bookings`, `GET /api/admin/customers`
