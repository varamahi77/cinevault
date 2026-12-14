export type Role = 'CUSTOMER' | 'ADMIN';
export type MovieStatus = 'NOW_SHOWING' | 'UPCOMING' | 'ARCHIVED';
export type SeatCategory = 'SILVER' | 'GOLD' | 'BALCONY';
export type ShowStatus = 'ACTIVE' | 'CANCELLED';
export type ShowSeatStatus = 'AVAILABLE' | 'BOOKED' | 'DISABLED';
export type BookingStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED';
export type PaymentMethod = 'UPI' | 'CASH';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUND_RECORDED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: Role;
  createdAt: string;
}

export interface Movie {
  id: number;
  title: string;
  description: string;
  language: string;
  genre: string;
  durationMinutes: number;
  certification: string;
  rating: number;
  releaseDate: string;
  status: MovieStatus;
  posterUrl: string | null;
  featured: boolean;
  popular: boolean;
  createdAt: string;
}

export interface Screen {
  id: number;
  theatreId: number;
  theatreName: string;
  name: string;
  capacity: number;
  configuredSeatCount: number;
  createdAt: string;
}

export interface Theatre {
  id: number;
  name: string;
  city: string;
  address: string;
  contactNumber: string | null;
  screenCount: number;
  screens: Screen[];
  createdAt: string;
}

export interface Seat {
  id: number;
  screenId: number;
  rowLabel: string;
  seatNumber: number;
  seatCode: string;
  category: SeatCategory;
  active: boolean;
}

export interface Show {
  id: number;
  movieId: number;
  movieTitle: string;
  moviePosterUrl: string | null;
  movieCertification: string;
  movieLanguage: string;
  movieDurationMinutes: number;
  theatreId: number;
  theatreName: string;
  theatreCity: string;
  theatreAddress: string;
  screenId: number;
  screenName: string;
  showDate: string;
  showTime: string;
  format: string;
  silverPrice: number;
  goldPrice: number;
  balconyPrice: number;
  status: ShowStatus;
  availableSeats: number;
  totalSeats: number;
  createdAt: string;
}

export interface TheatreShowtime {
  theatreId: number;
  theatreName: string;
  city: string;
  address: string;
  shows: Show[];
}

export interface ShowSeat {
  id: number;
  showId: number;
  seatId: number;
  rowLabel: string;
  seatNumber: number;
  seatCode: string;
  category: SeatCategory;
  price: number;
  status: ShowSeatStatus;
}

export interface BookingSeat {
  id: number;
  showSeatId: number;
  seatCode: string;
  category: SeatCategory;
  price: number;
}

export interface Payment {
  id: number;
  bookingId: number;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionReference: string | null;
  upiId: string | null;
  confirmationNumber: string | null;
  verifiedByAdminEmail: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface Booking {
  id: number;
  bookingCode: string;
  confirmationNumber: string | null;
  userId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  showId: number;
  movieId: number;
  movieTitle: string;
  moviePosterUrl: string | null;
  movieCertification: string;
  movieLanguage: string;
  theatreName: string;
  theatreCity: string;
  theatreAddress: string;
  screenName: string;
  showDate: string;
  showTime: string;
  showFormat: string;
  seatCount: number;
  totalAmount: number;
  status: BookingStatus;
  cancellable: boolean;
  seats: BookingSeat[];
  payment: Payment | null;
  createdAt: string;
  cancelledAt: string | null;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalMovies: number;
  totalTheatres: number;
  totalScreens: number;
  totalShows: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  pendingCashPayments: number;
}

export interface UpiConfig {
  upiId: string;
  merchantName: string;
  simulationNotice: string;
}

export interface ApiErrorPayload {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  fieldErrors?: Record<string, string>;
}
