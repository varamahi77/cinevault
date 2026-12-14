import { Link } from 'react-router-dom';
import { User as UserIcon, Mail, Phone, Shield, Ticket } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/format';

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display font-bold text-3xl text-white">Account Profile</h1>

      <div className="bg-[#121218] border border-white/10 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-4 border-b border-white/10 pb-5">
          <div className="w-12 h-12 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
            <UserIcon className="w-6 h-6 text-violet-300" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-xl text-white">{user.fullName}</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Role: <span className="text-violet-300 font-medium">{user.role}</span> · Joined{' '}
              {formatDate(user.createdAt?.split('T')[0])}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#09090D] border border-white/10">
            <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
            <div>
              <p className="text-xs text-zinc-500">Email</p>
              <p className="text-zinc-200">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-[#09090D] border border-white/10">
            <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
            <div>
              <p className="text-xs text-zinc-500">Phone</p>
              <p className="text-zinc-200 tabular-nums">{user.phoneNumber}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/my-bookings"
            className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors"
          >
            <Ticket className="w-4 h-4" />
            <span>My Bookings</span>
          </Link>
          {user.role === 'ADMIN' && (
            <Link
              to="/admin"
              className="px-4 py-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors"
            >
              <Shield className="w-4 h-4 text-violet-400" />
              <span>Open Admin Dashboard</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
