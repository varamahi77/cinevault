import { useEffect, useState } from 'react';
import { Search, CheckCircle2 } from 'lucide-react';
import { adminService } from '../services/adminService';
import { paymentService } from '../services/paymentService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatINR, formatShowTime } from '../utils/format';
import type { Booking } from '../types';

export default function ManageBookings() {
  const { showSuccess, showError } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);

  const loadBookings = async (q?: string, st?: string) => {
    try {
      setLoading(true);
      const data = await adminService.getBookings(q, st);
      setBookings(data);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings(query, statusFilter);
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadBookings(query, statusFilter);
  };

  const handleVerifyCash = async (booking: Booking) => {
    if (!booking.payment) return;
    try {
      setVerifyingId(booking.payment.id);
      const updated = await paymentService.verifyCashPayment(
        booking.payment.id,
        booking.confirmationNumber || undefined
      );
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? updated : b)));
      showSuccess(`Cash payment verified for confirmation ${booking.confirmationNumber}.`);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-white">Bookings &amp; Cash Verification</h1>
        <p className="text-sm text-zinc-400">
          Search customer bookings, inspect seat reservations, and verify pending theatre cash payments.
        </p>
      </div>

      <div className="bg-[#121218] border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by booking ID, confirmation number, or customer..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white placeholder-zinc-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white"
          >
            Search
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PENDING_PAYMENT">Pending Payment</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center text-sm text-zinc-400">
          No bookings found matching the current search or filter.
        </div>
      ) : (
        <div className="bg-[#121218] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-zinc-400 bg-[#0E0E14]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Booking / Ref</th>
                <th className="py-3.5 px-4 font-medium">Customer</th>
                <th className="py-3.5 px-4 font-medium">Movie &amp; Show</th>
                <th className="py-3.5 px-4 font-medium">Seats</th>
                <th className="py-3.5 px-4 font-medium">Amount</th>
                <th className="py-3.5 px-4 font-medium">Payment</th>
                <th className="py-3.5 px-4 font-medium">Booking Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {bookings.map((b) => {
                const isPendingCash =
                  b.status !== 'CANCELLED' &&
                  b.payment?.method === 'CASH' &&
                  b.payment?.status === 'PENDING';

                return (
                  <tr key={b.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-4">
                      <p className="font-mono text-xs text-white">#{b.id} · {b.bookingCode}</p>
                      {b.confirmationNumber && (
                        <p className="font-mono text-[11px] text-violet-300 mt-0.5">
                          {b.confirmationNumber}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-white font-medium">{b.customerName}</p>
                      <p className="text-xs text-zinc-400">{b.customerEmail}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-white">{b.movieTitle}</p>
                      <p className="text-xs text-zinc-400 tabular-nums">
                        {b.theatreName} · {formatDate(b.showDate)} {formatShowTime(b.showTime)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-zinc-200">
                      {b.seats.map((s) => s.seatCode).join(', ')}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-white tabular-nums">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {b.payment ? (
                        <div>
                          <span className="text-zinc-200 font-medium">{b.payment.method}</span>
                          <span className="text-zinc-500"> · </span>
                          <span
                            className={
                              b.payment.status === 'SUCCESS'
                                ? 'text-emerald-400'
                                : b.payment.status === 'PENDING'
                                ? 'text-amber-400'
                                : 'text-zinc-400'
                            }
                          >
                            {b.payment.status}
                          </span>
                        </div>
                      ) : (
                        <span className="text-zinc-500">Unpaid</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <span
                        className={
                          b.status === 'CONFIRMED'
                            ? 'text-emerald-400'
                            : b.status === 'CANCELLED'
                            ? 'text-rose-400'
                            : 'text-amber-400'
                        }
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isPendingCash && b.payment ? (
                        <button
                          type="button"
                          disabled={verifyingId === b.payment.id}
                          onClick={() => handleVerifyCash(b)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {verifyingId === b.payment.id ? 'Verifying...' : 'Mark Cash Received'}
                          </span>
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-500">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
