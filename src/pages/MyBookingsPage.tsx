import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, XCircle } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatINR, formatShowTime } from '../utils/format';
import type { Booking } from '../types';

type BookingTab = 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export default function MyBookingsPage() {
  const { showSuccess, showError } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState<BookingTab>('UPCOMING');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filtered = useMemo(() => {
    const now = new Date();
    return bookings.filter((b) => {
      const showDateTime = new Date(`${b.showDate}T${b.showTime}`);
      if (tab === 'CANCELLED') return b.status === 'CANCELLED';
      if (tab === 'UPCOMING') return b.status !== 'CANCELLED' && showDateTime >= now;
      return b.status !== 'CANCELLED' && showDateTime < now;
    });
  }, [bookings, tab]);

  const handleCancel = async (id: number) => {
    try {
      setCancellingId(id);
      const updated = await bookingService.cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      showSuccess('Booking cancelled and seats released.');
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">My Bookings</h1>
          <p className="text-sm text-zinc-400 mt-1">
            View your upcoming tickets, past shows, and cancelled reservations.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#121218] border border-white/10 rounded-lg self-start">
          {(['UPCOMING', 'COMPLETED', 'CANCELLED'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                tab === item ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item === 'UPCOMING' ? 'Upcoming' : item === 'COMPLETED' ? 'Completed' : 'Cancelled'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your booking history..." />
      ) : error ? (
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center space-y-3">
          <Ticket className="w-8 h-8 text-violet-400 mx-auto" />
          <p className="text-base font-medium text-white">
            No {tab.toLowerCase()} bookings found
          </p>
          <p className="text-sm text-zinc-400">
            Explore currently showing movies to book seats for your next show.
          </p>
          <div className="pt-2">
            <Link
              to="/movies"
              className="inline-flex items-center px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors"
            >
              Browse Movies
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => (
            <div
              key={booking.id}
              className="bg-[#121218] border border-white/10 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-mono text-zinc-300">
                    Booking #{booking.id} · {booking.bookingCode}
                  </span>
                  {booking.confirmationNumber && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="font-mono text-violet-300">
                        Ref: {booking.confirmationNumber}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <span
                    className={`font-medium ${
                      booking.status === 'CONFIRMED'
                        ? 'text-emerald-400'
                        : booking.status === 'CANCELLED'
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <h2 className="font-display font-bold text-xl text-white">
                  {booking.movieTitle}
                </h2>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-violet-400" />
                    {booking.theatreName} ({booking.screenName})
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    {formatDate(booking.showDate)} · {formatShowTime(booking.showTime)}
                  </span>
                </div>

                <div className="text-xs text-zinc-400 pt-1">
                  Seats:{' '}
                  <span className="font-mono text-zinc-200">
                    {booking.seats.map((s) => `${s.seatCode} (${s.category})`).join(', ')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/10">
                <div className="lg:text-right">
                  <p className="font-mono font-bold text-xl text-white tabular-nums">
                    {formatINR(booking.totalAmount)}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {booking.payment
                      ? `${booking.payment.method} · ${booking.payment.status}`
                      : 'Payment pending'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {booking.status === 'PENDING_PAYMENT' ? (
                    <Link
                      to={`/bookings/${booking.id}/payment`}
                      className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors"
                    >
                      Complete Payment
                    </Link>
                  ) : (
                    <Link
                      to={`/bookings/${booking.id}/confirmation`}
                      className="px-4 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-white transition-colors"
                    >
                      View Ticket
                    </Link>
                  )}

                  {booking.cancellable && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="px-3.5 py-2 rounded-lg border border-rose-500/35 text-rose-300 hover:bg-rose-500/10 disabled:opacity-50 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
