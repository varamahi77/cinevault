import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { showService } from '../services/showService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Seat from '../components/Seat';
import SeatLegend from '../components/SeatLegend';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatINR, formatShowTime } from '../utils/format';
import type { SeatCategory, Show, ShowSeat } from '../types';

const CATEGORY_ORDER: SeatCategory[] = ['BALCONY', 'GOLD', 'SILVER'];

export default function SeatSelectionPage() {
  const { showId } = useParams<{ showId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showError } = useToast();

  const [show, setShow] = useState<Show | null>(null);
  const [seats, setSeats] = useState<ShowSeat[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [limitWarning, setLimitWarning] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!showId) return;
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [showData, seatData] = await Promise.all([
          showService.getShowById(showId),
          showService.getShowSeats(showId),
        ]);
        if (active) {
          setShow(showData);
          setSeats(seatData);
        }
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
  }, [showId]);

  const groupedByCategory = useMemo(() => {
    const groups: Record<SeatCategory, { price: number; rows: Map<string, ShowSeat[]> }> = {
      BALCONY: { price: show?.balconyPrice ?? 0, rows: new Map() },
      GOLD: { price: show?.goldPrice ?? 0, rows: new Map() },
      SILVER: { price: show?.silverPrice ?? 0, rows: new Map() },
    };

    for (const s of seats) {
      const catGroup = groups[s.category];
      const existing = catGroup.rows.get(s.rowLabel) || [];
      existing.push(s);
      catGroup.rows.set(s.rowLabel, existing);
    }

    for (const cat of CATEGORY_ORDER) {
      for (const [, rowSeats] of groups[cat].rows) {
        rowSeats.sort((a, b) => a.seatNumber - b.seatNumber);
      }
    }

    return groups;
  }, [seats, show]);

  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedIds.includes(s.id)),
    [seats, selectedIds]
  );

  const totalAmount = useMemo(
    () => selectedSeats.reduce((acc, s) => acc + Number(s.price), 0),
    [selectedSeats]
  );

  const handleToggleSeat = (seat: ShowSeat) => {
    if (seat.status !== 'AVAILABLE') return;
    setLimitWarning(null);

    if (selectedIds.includes(seat.id)) {
      setSelectedIds((prev) => prev.filter((id) => id !== seat.id));
      return;
    }

    if (selectedIds.length >= 10) {
      setLimitWarning('You can select a maximum of 10 seats per booking.');
      return;
    }

    setSelectedIds((prev) => [...prev, seat.id]);
  };

  const handleProceed = async () => {
    if (!show || selectedIds.length === 0) return;
    if (!user) {
      navigate('/login', { state: { from: `/shows/${show.id}/seats` } });
      return;
    }

    try {
      setSubmitting(true);
      const booking = await bookingService.createBooking(show.id, selectedIds);
      navigate(`/bookings/${booking.id}/payment`);
    } catch (err) {
      const msg = extractErrorMessage(err);
      showError(msg);
      // Refresh seats in case another customer booked one concurrently
      try {
        const refreshed = await showService.getShowSeats(show.id);
        setSeats(refreshed);
        setSelectedIds((prev) =>
          prev.filter((id) => refreshed.some((s) => s.id === id && s.status === 'AVAILABLE'))
        );
      } catch {
        // Ignore secondary refresh error
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading auditorium seat layout..." />;

  if (error || !show) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error || 'Show not found.'}
        </div>
        <Link to="/movies" className="text-sm text-violet-400 hover:text-violet-300 inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Browse Movies
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32 space-y-8">
      {/* Top Show Summary */}
      <div className="bg-[#121218] border border-white/10 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to={`/movies/${show.movieId}/theatres`}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Change Showtime
          </Link>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-white">
            {show.movieTitle}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            {show.theatreName} ({show.screenName}) · {formatDate(show.showDate)} ·{' '}
            <span className="font-mono text-zinc-200">{formatShowTime(show.showTime)}</span> · {show.format}
          </p>
        </div>

        <div className="text-xs text-zinc-400 tabular-nums">
          <span className="text-white font-semibold">{show.availableSeats}</span> of {show.totalSeats} seats available
        </div>
      </div>

      {/* Legend */}
      <SeatLegend
        silverPrice={show.silverPrice}
        goldPrice={show.goldPrice}
        balconyPrice={show.balconyPrice}
      />

      {limitWarning && (
        <div
          role="alert"
          className="bg-amber-500/10 border border-amber-500/40 text-amber-200 rounded-xl px-4 py-3 text-sm flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{limitWarning}</span>
        </div>
      )}

      {/* Cinema Seat Grid */}
      <div className="bg-[#121218] border border-white/10 rounded-xl p-6 sm:p-8 space-y-10">
        {/* Screen Indicator at Top */}
        <div className="flex flex-col items-center space-y-2">
          <div className="w-full max-w-2xl h-2.5 rounded-t-full bg-gradient-to-r from-violet-500/20 via-violet-400 to-violet-500/20 shadow-[0_8px_28px_rgba(139,92,246,0.35)]" />
          <p className="text-[11px] uppercase tracking-[0.25em] text-zinc-400">
            Screen This Way
          </p>
        </div>

        <div className="overflow-x-auto cinema-scroll pb-2">
          <div className="min-w-max mx-auto flex flex-col gap-8">
            {CATEGORY_ORDER.map((category) => {
              const catData = groupedByCategory[category];
              if (catData.rows.size === 0) return null;
              const rows = Array.from(catData.rows.entries());

              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      {category}
                    </span>
                    <span className="text-xs font-mono text-zinc-400 tabular-nums">
                      {formatINR(catData.price)}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {rows.map(([rowLabel, rowSeats]) => (
                      <div key={rowLabel} className="flex items-center gap-3">
                        <span className="w-7 text-xs font-mono font-semibold text-zinc-400 text-right shrink-0">
                          {rowLabel}
                        </span>
                        <div className="flex items-center gap-2">
                          {rowSeats.map((seat) => (
                            <Seat
                              key={seat.id}
                              seat={seat}
                              selected={selectedIds.includes(seat.id)}
                              onToggle={handleToggleSeat}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Sticky Summary Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-[#0D0D13]/95 backdrop-blur-md border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div>
              <span className="text-zinc-400">Selected Seats: </span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {selectedSeats.length > 0
                  ? `${selectedSeats.length} (${selectedSeats.map((s) => s.seatCode).join(', ')})`
                  : '0'}
              </span>
            </div>
            <div className="text-zinc-600 hidden sm:inline">|</div>
            <div>
              <span className="text-zinc-400">Total: </span>
              <span className="font-mono font-bold text-lg text-white tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedIds.length === 0 || submitting}
            onClick={handleProceed}
            className="px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            {submitting
              ? 'Reserving Seats...'
              : !user
              ? 'Login to Book Seats'
              : `Proceed to Payment (${formatINR(totalAmount)})`}
          </button>
        </div>
      </div>
    </div>
  );
}
