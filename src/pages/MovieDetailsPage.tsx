import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Star, Clock, Calendar, ArrowLeft, Ticket } from 'lucide-react';
import { movieService } from '../services/movieService';
import { theatreService } from '../services/theatreService';
import MoviePoster from '../components/MoviePoster';
import TheatreCard from '../components/TheatreCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatDuration } from '../utils/format';
import type { Movie, TheatreShowtime } from '../types';

export default function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [theatres, setTheatres] = useState<TheatreShowtime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [m, t] = await Promise.all([
          movieService.getMovieById(id),
          theatreService.getTheatresByMovie(id),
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
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading movie details..." />;

  if (error || !movie) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error || 'Movie not found.'}
        </div>
        <Link to="/movies" className="inline-flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300">
          <ArrowLeft className="w-4 h-4" />
          Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <section className="border-b border-white/10 bg-gradient-to-b from-[#161126] to-[#09090D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <Link
            to="/movies"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Movies
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4 lg:col-span-3">
              <div className="aspect-[2/3] rounded-xl overflow-hidden border border-white/15 bg-[#121218] shadow-2xl">
                <MoviePoster
                  posterUrl={movie.posterUrl}
                  title={movie.title}
                  className="w-full h-full"
                />
              </div>
            </div>

            <div className="md:col-span-8 lg:col-span-9 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-violet-400 uppercase tracking-wide">
                  {movie.status.replace('_', ' ')}
                </p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
                  {movie.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white tabular-nums bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {Number(movie.rating).toFixed(1)} / 10
                </span>
                <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs font-medium">
                  {movie.certification}
                </span>
                <span>{movie.language}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4 text-zinc-400" />
                  {formatDuration(movie.durationMinutes)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-4 h-4 text-zinc-400" />
                  {formatDate(movie.releaseDate)}
                </span>
              </div>

              <p className="text-zinc-300 text-base leading-relaxed max-w-3xl">
                {movie.description}
              </p>

              <div className="pt-2">
                <Link
                  to={`/movies/${movie.id}/theatres`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Book Tickets</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display font-bold text-2xl text-white">
            Available Theatres &amp; Showtimes
          </h2>
          <Link
            to={`/movies/${movie.id}/theatres`}
            className="text-sm font-medium text-violet-400 hover:text-violet-300"
          >
            Select by date
          </Link>
        </div>

        {theatres.length === 0 ? (
          <div className="bg-[#121218] border border-white/10 rounded-xl p-8 text-center text-sm text-zinc-400">
            No active shows are scheduled for this movie yet. Check back soon.
          </div>
        ) : (
          <div className="space-y-4">
            {theatres.map((theatre) => (
              <TheatreCard key={theatre.theatreId} theatre={theatre} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
