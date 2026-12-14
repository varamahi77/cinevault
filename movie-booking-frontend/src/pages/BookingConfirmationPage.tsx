import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Ticket, Printer } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import MoviePoster from '../components/MoviePoster';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatINR, formatShowTime } from '../utils/format';
import type { Booking } from '../types';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await bookingService.getBookingById(bookingId);
        if (active) setBooking(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [bookingId]);

  if (loading) return <LoadingSpinner label="Loading digital ticket..." />;

  if (error || !booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error || 'Booking confirmation not found.'}
        </div>
        <Link to="/my-bookings" className="text-sm text-violet-400 hover:text-violet-300">
          Back to My Bookings
        </Link>
      </div>
    );
  }

  const isCashPending =
    booking.payment?.method === 'CASH' && booking.payment?.status === 'PENDING';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isCashPending ? (
            <Clock className="w-7 h-7 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
          )}
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {booking.status === 'CANCELLED'
                ? 'Booking Cancelled'
                : isCashPending
                ? 'Booking Reserved — Pay at Theatre'
                : 'Booking Confirmed'}
            </h1>
            <p className="text-sm text-zinc-400">
              {isCashPending
                ? 'Present your confirmation number at the theatre box office and pay cash.'
                : 'Your digital ticket is confirmed and ready.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg border border-white/15 bg-[#121218] hover:bg-white/10 text-xs font-medium text-zinc-200 inline-flex items-center gap-2 self-start"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Ticket</span>
        </button>
      </div>

      {/* Digital Ticket Card */}
      <div className="bg-[#121218] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        {/* Confirmation Number Highlight */}
        <div className="bg-gradient-to-r from-violet-950/80 via-[#19132B] to-[#121218] border-b border-white/10 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-violet-300 uppercase tracking-wider">Confirmation Number</p>
            <p className="font-mono font-bold text-2xl text-white tracking-wide mt-0.5">
              {booking.confirmationNumber || booking.bookingCode}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-zinc-400">Booking ID</p>
            <p className="font-mono text-sm font-semibold text-zinc-200">
              #{booking.id} · {booking.bookingCode}
            </p>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
          <div className="sm:col-span-4">
            <div className="aspect-[2/3] rounded-xl overflow-hidden border border-white/10 bg-[#09090D]">
              <MoviePoster
                posterUrl={booking.moviePosterUrl}
                title={booking.movieTitle}
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="sm:col-span-8 space-y-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-white">
                {booking.movieTitle}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                {booking.movieCertification} · {booking.movieLanguage} · {booking.showFormat}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-zinc-400">Theatre &amp; Screen</p>
                <p className="font-medium text-white mt-0.5">{booking.theatreName}</p>
                <p className="text-xs text-zinc-400 mt-0.5 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
                  <span>
                    {booking.screenName} · {booking.theatreAddress}, {booking.theatreCity}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Date &amp; Showtime</p>
                <p className="font-medium text-white mt-0.5">{formatDate(booking.showDate)}</p>
                <p className="font-mono text-sm text-violet-300 mt-0.5">
                  {formatShowTime(booking.showTime)}
                </p>
              </div>
            </div>

            <div className="border-t border-dashed border-white/15 pt-4 space-y-2">
              <p className="text-xs text-zinc-400">Seats ({booking.seatCount})</p>
              <div className="flex flex-wrap gap-2">
                {booking.seats.map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-1 rounded-md bg-[#09090D] border border-white/15 font-mono text-xs text-white"
                  >
                    {s.seatCode} <span className="text-zinc-400">({s.category})</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-zinc-400">Total Amount</p>
                <p className="font-mono font-bold text-white tabular-nums mt-0.5">
                  {formatINR(booking.totalAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Payment Method</p>
                <p className="font-medium text-zinc-200 mt-0.5">
                  {booking.payment?.method || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Payment Status</p>
                <p
                  className={`font-medium mt-0.5 ${
                    booking.payment?.status === 'SUCCESS'
                      ? 'text-emerald-400'
                      : booking.payment?.status === 'PENDING'
                      ? 'text-amber-400'
                      : 'text-zinc-300'
                  }`}
                >
                  {booking.payment?.status || 'PENDING'}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Booking Status</p>
                <p className="font-medium text-white mt-0.5">{booking.status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <Link
          to="/my-bookings"
          className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white inline-flex items-center gap-2 transition-colors"
        >
          <Ticket className="w-4 h-4" />
          <span>View My Bookings</span>
        </Link>
        <Link to="/movies" className="text-sm text-zinc-400 hover:text-white">
          Browse More Movies
        </Link>
      </div>
    </div>
  );
}
