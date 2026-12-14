import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#09090D] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <div className="flex items-center gap-3">
          <span className="font-display font-semibold text-sm text-zinc-200">CineVault</span>
          <span>© {new Date().getFullYear()} CineVault Ticketing</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/movies" className="hover:text-zinc-300 transition-colors">
            Browse Movies
          </Link>
          <Link to="/my-bookings" className="hover:text-zinc-300 transition-colors">
            My Bookings
          </Link>
          <Link to="/login" className="hover:text-zinc-300 transition-colors">
            Account
          </Link>
        </div>
      </div>
    </footer>
  );
}
