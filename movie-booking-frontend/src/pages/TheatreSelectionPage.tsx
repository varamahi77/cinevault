import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Star } from 'lucide-react';
import { movieService } from '../services/movieService';
import { theatreService } from '../services/theatreService';
import TheatreCard from '../components/TheatreCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDuration } from '../utils/format';
import type { Movie, TheatreShowtime } from '../types';

function buildNextDays(count: number): { iso: string; day: string; dateNum: string; month: string }[] {
  const days = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    days.push({
      iso,
      day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateNum: String(d.getDate()).padStart(2, '0'),
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  return days;
}

export default function TheatreSelectionPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const dateOptions = useMemo(() => buildNextDays(7), []);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [movie, setMovie] = useState<Movie | null>(null);
  const [theatres, setTheatres] = useState<TheatreShowtime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!movieId) return;
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [m, t] = await Promise.all([
          movieService.getMovieById(movieId),
          theatreService.getTheatresByMovie(movieId, selectedDate || undefined),
        ]);
        if (active) {
          setMovie(m);
          setTheatres(t);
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
  }, [movieId, selectedDate]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {movie && (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-6 space-y-3">
          <Link
            to={`/movies/${movie.id}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Movie Details
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                {movie.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-zinc-400 mt-1.5">
                <span className="inline-flex items-center gap-1 text-white font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {Number(movie.rating).toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{movie.certification}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.language}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(movie.durationMinutes)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Date Selector */}
      <div className="flex items-center gap-2.5 overflow-x-auto cinema-scroll pb-2">
        <button
          type="button"
          onClick={() => setSelectedDate('')}
          className={`px-4 py-2.5 rounded-xl border text-left transition-colors shrink-0 ${
            selectedDate === ''
              ? 'bg-violet-600 border-violet-500 text-white'
              : 'bg-[#121218] border-white/10 text-zinc-300 hover:border-white/25'
          }`}
        >
          <div className="text-[11px] uppercase tracking-wide opacity-80">Schedule</div>
          <div className="text-sm font-semibold">All Dates</div>
        </button>

        {dateOptions.map((d) => {
          const isActive = selectedDate === d.iso;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => setSelectedDate(d.iso)}
              className={`px-4 py-2 rounded-xl border text-center transition-colors min-w-[78px] shrink-0 ${
                isActive
                  ? 'bg-violet-600 border-violet-500 text-white'
                  : 'bg-[#121218] border-white/10 text-zinc-300 hover:border-white/25'
              }`}
            >
              <div className="text-[11px] opacity-80">{d.day}</div>
              <div className="font-display font-bold text-base tabular-nums">{d.dateNum}</div>
              <div className="text-[11px] opacity-80">{d.month}</div>
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingSpinner label="Finding theatres and showtimes..." />
      ) : error ? (
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error}
        </div>
      ) : theatres.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center space-y-2">
          <p className="text-base font-medium text-white">No theatres screening on this selection</p>
          <p className="text-sm text-zinc-400">
            Try selecting &ldquo;All Dates&rdquo; or another date to view available showtimes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {theatres.map((theatre) => (
            <TheatreCard key={theatre.theatreId} theatre={theatre} />
          ))}
        </div>
      )}
    </div>
  );
}
