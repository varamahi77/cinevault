import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QrCode, Banknote, ShieldCheck, Info } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { paymentService } from '../services/paymentService';
import { useToast } from '../hooks/useToast';
import UpiQrCode from '../components/UpiQrCode';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatINR, formatShowTime } from '../utils/format';
import type { Booking, UpiConfig } from '../types';

export default function PaymentPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [upiConfig, setUpiConfig] = useState<UpiConfig | null>(null);
  const [method, setMethod] = useState<'UPI' | 'CASH'>('UPI');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const [b, cfg] = await Promise.all([
          bookingService.getBookingById(bookingId),
          paymentService.getUpiConfig(),
        ]);
        if (active) {
          setBooking(b);
          setUpiConfig(cfg);
          if (b.status === 'CONFIRMED' && b.payment) {
            navigate(`/bookings/${b.id}/confirmation`, { replace: true });
          }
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
  }, [bookingId, navigate]);

  const handleSimulatedUpiConfirm = async () => {
    if (!booking) return;
    try {
      setProcessing(true);
      await paymentService.simulateUpi(booking.id, true);
      showSuccess('Simulated UPI payment confirmed. Your tickets are ready.');
      navigate(`/bookings/${booking.id}/confirmation`);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  const handleCashConfirm = async () => {
    if (!booking) return;
    try {
      setProcessing(true);
      await paymentService.reserveCash(booking.id);
      showSuccess('Booking reserved for Cash at Theatre. Present your confirmation number at the box office.');
      navigate(`/bookings/${booking.id}/confirmation`);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing checkout summary..." />;

  if (error || !booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error || 'Booking not found.'}
        </div>
        <Link to="/my-bookings" className="text-sm text-violet-400 hover:text-violet-300">
          Go to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-white">Complete Payment</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Booking Reference <span className="font-mono text-zinc-200">{booking.bookingCode}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Payment Method Selection */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 gap-3 p-1.5 bg-[#121218] border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setMethod('UPI')}
              className={`py-3 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                method === 'UPI'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>UPI (Simulated)</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('CASH')}
              className={`py-3 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                method === 'CASH'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Banknote className="w-4 h-4" />
              <span>Cash at Theatre</span>
            </button>
          </div>

          {method === 'UPI' ? (
            <div className="bg-[#121218] border border-white/10 rounded-xl p-6 space-y-6">
              <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-3.5 flex items-start gap-3 text-xs text-violet-200">
                <Info className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                <p>
                  {upiConfig?.simulationNotice ||
                    'Simulated UPI Payment: This is a demonstration checkout and no real money is transferred.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <UpiQrCode
                  upiId={upiConfig?.upiId || 'cinevault.tickets@upi'}
                  merchantName={upiConfig?.merchantName || 'CineVault Cinemas'}
                  amount={Number(booking.totalAmount)}
                  bookingCode={booking.bookingCode}
                />

                <div className="space-y-3 text-sm flex-1">
                  <div>
                    <p className="text-xs text-zinc-400">Configured UPI ID</p>
                    <p className="font-mono font-semibold text-white text-base mt-0.5">
                      {upiConfig?.upiId || 'cinevault.tickets@upi'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Payee</p>
                    <p className="text-zinc-200">{upiConfig?.merchantName || 'CineVault Cinemas'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Amount Payable</p>
                    <p className="font-mono font-bold text-2xl text-white tabular-nums">
                      {formatINR(booking.totalAmount)}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={handleSimulatedUpiConfirm}
                className="w-full py-3.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {processing
                    ? 'Recording Simulated Payment...'
                    : `Confirm Simulated UPI Payment (${formatINR(booking.totalAmount)})`}
                </span>
              </button>
            </div>
          ) : (
            <div className="bg-[#121218] border border-white/10 rounded-xl p-6 space-y-5">
              <div className="space-y-2">
                <h2 className="font-display font-semibold text-lg text-white">
                  Pay Cash at Theatre Box Office
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Reserve your selected seats now and generate a unique booking confirmation number. Present that confirmation number at the theatre counter and pay{' '}
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {formatINR(booking.totalAmount)}
                  </span>{' '}
                  in cash before entry.
                </p>
              </div>

              <div className="bg-[#09090D] border border-white/10 rounded-lg p-4 text-xs text-zinc-400 space-y-1.5">
                <p>• Payment status will remain Pending Cash until verified by the theatre administrator.</p>
                <p>• You can view or cancel this booking before the show starts from My Bookings.</p>
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={handleCashConfirm}
                className="w-full py-3.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-sm font-semibold text-white transition-colors"
              >
                {processing
                  ? 'Generating Confirmation Number...'
                  : `Confirm Cash Reservation (${formatINR(booking.totalAmount)})`}
              </button>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-[#121218] border border-white/10 rounded-xl p-6 space-y-5">
          <h2 className="font-display font-semibold text-lg text-white border-b border-white/10 pb-3">
            Booking Summary
          </h2>

          <div className="space-y-1.5">
            <h3 className="font-display font-semibold text-base text-white">
              {booking.movieTitle}
            </h3>
            <p className="text-xs text-zinc-400">
              {booking.movieCertification} · {booking.movieLanguage} · {booking.showFormat}
            </p>
            <p className="text-sm text-zinc-300 pt-1">
              {booking.theatreName} ({booking.screenName})
            </p>
            <p className="text-xs text-zinc-400">
              {formatDate(booking.showDate)} at{' '}
              <span className="font-mono text-zinc-200">{formatShowTime(booking.showTime)}</span>
            </p>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2.5">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">
              Selected Seats ({booking.seatCount})
            </p>
            <div className="space-y-2">
              {booking.seats.map((seat) => (
                <div key={seat.id} className="flex items-center justify-between text-sm">
                  <span className="text-zinc-200">
                    <span className="font-mono font-semibold text-white">{seat.seatCode}</span>
                    <span className="text-zinc-500"> · {seat.category}</span>
                  </span>
                  <span className="font-mono text-zinc-200 tabular-nums">
                    {formatINR(seat.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">Total Payable</span>
            <span className="font-mono font-bold text-xl text-white tabular-nums">
              {formatINR(booking.totalAmount)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
