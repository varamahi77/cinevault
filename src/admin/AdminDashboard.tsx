import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Film,
  Building2,
  Monitor,
  CalendarClock,
  Ticket,
  IndianRupee,
  Clock,
} from 'lucide-react';
import { adminService } from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatINR } from '../utils/format';
import type { AdminDashboardStats } from '../types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await adminService.getDashboard();
        if (active) setStats(data);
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
  }, []);

  if (loading) return <LoadingSpinner label="Calculating live database statistics..." />;

  if (error || !stats) {
    return (
      <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
        {error || 'Unable to load dashboard metrics.'}
      </div>
    );
  }

  const cards = [
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users, to: '/admin/bookings' },
    { label: 'Total Movies', value: stats.totalMovies, icon: Film, to: '/admin/movies' },
    { label: 'Total Theatres', value: stats.totalTheatres, icon: Building2, to: '/admin/theatres' },
    { label: 'Total Screens', value: stats.totalScreens, icon: Monitor, to: '/admin/screens' },
    { label: 'Total Shows', value: stats.totalShows, icon: CalendarClock, to: '/admin/shows' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: Ticket, to: '/admin/bookings' },
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee, to: '/admin/bookings' },
    { label: 'Pending Cash Payments', value: stats.pendingCashPayments, icon: Clock, to: '/admin/bookings' },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
          Dashboard Overview
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Live metrics computed directly from PostgreSQL records.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-[#121218] border border-white/10 hover:border-violet-500/40 rounded-xl p-5 space-y-3 transition-colors"
            >
              <div className="flex items-center justify-between text-zinc-400">
                <span className="text-xs font-medium">{card.label}</span>
                <Icon className="w-4 h-4 text-violet-400" />
              </div>
              <p className="font-display font-bold text-2xl text-white tabular-nums">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Quick Workflow Guide */}
      <div className="bg-[#121218] border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="font-display font-semibold text-lg text-white">
          Cinema Operations Workflow
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <Link to="/admin/movies" className="p-4 rounded-lg bg-[#09090D] border border-white/10 hover:border-violet-500/40 transition-colors">
            <p className="font-semibold text-white">1. Add Movies &amp; Posters</p>
            <p className="text-xs text-zinc-400 mt-1">Create movie records, ratings, and upload local poster files.</p>
          </Link>
          <Link to="/admin/theatres" className="p-4 rounded-lg bg-[#09090D] border border-white/10 hover:border-violet-500/40 transition-colors">
            <p className="font-semibold text-white">2. Theatres &amp; Screens</p>
            <p className="text-xs text-zinc-400 mt-1">Register theatre locations and add auditorium screens.</p>
          </Link>
          <Link to="/admin/seats" className="p-4 rounded-lg bg-[#09090D] border border-white/10 hover:border-violet-500/40 transition-colors">
            <p className="font-semibold text-white">3. Configure Seat Map</p>
            <p className="text-xs text-zinc-400 mt-1">Assign Silver, Gold, and Balcony rows to each screen.</p>
          </Link>
          <Link to="/admin/shows" className="p-4 rounded-lg bg-[#09090D] border border-white/10 hover:border-violet-500/40 transition-colors">
            <p className="font-semibold text-white">4. Publish Shows</p>
            <p className="text-xs text-zinc-400 mt-1">Connect movie, theatre, screen, timing, and INR prices.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
