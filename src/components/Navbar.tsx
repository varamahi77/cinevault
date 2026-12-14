import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, User as UserIcon, LogOut, Shield, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showSuccess('You have signed out.');
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 ${
      isActive
        ? 'text-white border-b-2 border-violet-500'
        : 'text-zinc-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#09090D]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          className="font-display font-bold text-xl tracking-tight text-white whitespace-nowrap shrink-0"
        >
          CineVault
        </Link>

        {/* Zone 2: Navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/movies" className={navLinkClass}>
            Movies
          </NavLink>
          <NavLink to="/my-bookings" className={navLinkClass}>
            My Bookings
          </NavLink>
          <Link
            to="/movies?focus=search"
            className="text-sm font-medium text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </Link>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        {/* Zone 3: Auth / Profile Action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm font-medium text-zinc-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-4 h-4 text-violet-400" />
                <span className="max-w-[140px] truncate">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-1.5 rounded-lg border border-white/15 bg-[#121218] hover:bg-white/10 text-xs font-medium text-zinc-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/10"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0D0D13] px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-zinc-200 hover:text-white">
              Home
            </Link>
            <Link to="/movies" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-zinc-200 hover:text-white">
              Movies
            </Link>
            <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-zinc-200 hover:text-white">
              My Bookings
            </Link>
            <Link to="/movies?focus=search" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-zinc-200 hover:text-white">
              Search Movies
            </Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-violet-300 hover:text-violet-200 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Admin Console</span>
              </Link>
            )}
          </div>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-zinc-200">
                  Profile ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-lg border border-white/15 bg-[#16161F] text-sm font-medium text-white"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-lg border border-white/15 text-sm font-medium text-zinc-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-lg bg-violet-600 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
