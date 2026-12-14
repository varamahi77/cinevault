import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, Film, ArrowRight, AlertTriangle } from 'lucide-react';
import { movieService } from '../services/movieService';
import MovieGrid from '../components/MovieGrid';
import MoviePoster from '../components/MoviePoster';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDuration } from '../utils/format';
import type { Movie } from '../types';

export default function HomePage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await movieService.getMovies();
        if (active) setMovies(Array.isArray(data) ? data : []);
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

  const safeMovies = useMemo(() => (Array.isArray(movies) ? movies : []), [movies]);

  const languages = useMemo(
    () => Array.from(new Set(safeMovies.map((m) => m.language))).sort(),
    [safeMovies]
  );
  const genres = useMemo(
    () => Array.from(new Set(safeMovies.map((m) => m.genre))).sort(),
    [safeMovies]
  );

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return safeMovies.filter((m) => {
      if (q && !m.title.toLowerCase().includes(q) && !m.genre.toLowerCase().includes(q)) {
        return false;
      }
      if (selectedLanguage && m.language !== selectedLanguage) return false;
      if (selectedGenre && m.genre !== selectedGenre) return false;
      return true;
    });
  }, [movies, search, selectedLanguage, selectedGenre]);

  const featuredMovie = useMemo(
    () => movies.find((m) => m.featured && m.status === 'NOW_SHOWING') || movies.find((m) => m.featured) || movies[0] || null,
    [movies]
  );

  const nowShowing = useMemo(
    () => filteredMovies.filter((m) => m.status === 'NOW_SHOWING'),
    [filteredMovies]
  );
  const upcoming = useMemo(
    () => filteredMovies.filter((m) => m.status === 'UPCOMING'),
    [filteredMovies]
  );
  const popular = useMemo(
    () => filteredMovies.filter((m) => m.popular),
    [filteredMovies]
  );

  return (
    <div className="space-y-14 pb-16">
      {/* Hero / Featured Movie Banner */}
      <section className="relative border-b border-white/10 bg-gradient-to-b from-[#151125] via-[#0D0D14] to-[#09090D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {featuredMovie ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-medium tracking-wide text-violet-400 uppercase">
                  Featured Premiere
                </p>
                <h1 className="font-display font-bold text-3xl sm:text-5xl text-white tracking-tight text-balance leading-[1.1]">
                  {featuredMovie.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white tabular-nums">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    {Number(featuredMovie.rating).toFixed(1)}/10
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredMovie.certification}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredMovie.language}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredMovie.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-zinc-400" />
                    {formatDuration(featuredMovie.durationMinutes)}
                  </span>
                </div>
                <p className="text-zinc-300 text-base leading-relaxed max-w-2xl line-clamp-3">
                  {featuredMovie.description}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to={
                      featuredMovie.status === 'NOW_SHOWING'
                        ? `/movies/${featuredMovie.id}/theatres`
                        : `/movies/${featuredMovie.id}`
                    }
                    className="px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <span>
                      {featuredMovie.status === 'NOW_SHOWING' ? 'Book Tickets' : 'View Movie Details'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/movies/${featuredMovie.id}`}
                    className="px-5 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition-colors whitespace-nowrap"
                  >
                    More Information
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <Link
                  to={`/movies/${featuredMovie.id}`}
                  className="w-64 sm:w-72 aspect-[2/3] rounded-xl overflow-hidden border border-white/15 shadow-2xl block hover:border-violet-400/60 transition-colors"
                >
                  <MoviePoster
                    posterUrl={featuredMovie.posterUrl}
                    title={featuredMovie.title}
                    className="w-full h-full"
                  />
                </Link>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl space-y-5 py-4">
              <p className="text-xs font-medium tracking-wide text-violet-400 uppercase">
                Cinema Ticketing Platform
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-5xl text-white tracking-tight text-balance leading-[1.1]">
                Reserve your seats for every premiere in real time.
              </h1>
              <p className="text-zinc-300 text-base leading-relaxed max-w-2xl">
                Browse live showtimes across theatres, select Silver, Gold, or Balcony seats, and get instant digital ticket confirmation.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/movies"
                  className="px-6 py-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#121218] border border-white/10 rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search movies by title or genre..."
              aria-label="Search movies"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              aria-label="Filter by language"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="">All Languages</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              aria-label="Filter by genre"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="">All Genres</option>
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading movies from cinema database..." />
      ) : error ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 flex items-start gap-4">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-base text-white">
                Unable to load movies
              </h2>
              <p className="text-sm text-zinc-300">{error}</p>
            </div>
          </div>
        </section>
      ) : movies.length === 0 ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/25 flex items-center justify-center mx-auto">
              <Film className="w-6 h-6 text-violet-400" />
            </div>
            <h2 className="font-display font-semibold text-xl text-white">
              No movies published yet
            </h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto">
              The cinema database is currently empty. An administrator can sign in to add movies, upload posters, configure theatres, and publish shows.
            </p>
            <div className="pt-2">
              <Link
                to="/login"
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors"
              >
                Sign In to Continue
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Now Showing */}
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display font-bold text-2xl text-white">Currently Showing</h2>
              <Link to="/movies?status=NOW_SHOWING" className="text-sm font-medium text-violet-400 hover:text-violet-300">
                View all
              </Link>
            </div>
            <MovieGrid
              movies={nowShowing}
              emptyMessage="No movies match your current filters in Currently Showing."
            />
          </section>

          {/* Popular Movies */}
          {popular.length > 0 && (
            <section className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display font-bold text-2xl text-white">Popular Movies</h2>
              </div>
              <MovieGrid movies={popular} />
            </section>
          )}

          {/* Upcoming Movies */}
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display font-bold text-2xl text-white">Upcoming Releases</h2>
              <Link to="/movies?status=UPCOMING" className="text-sm font-medium text-violet-400 hover:text-violet-300">
                View all
              </Link>
            </div>
            <MovieGrid
              movies={upcoming}
              emptyMessage="No upcoming releases match your current filters."
            />
          </section>
        </div>
      )}
    </div>
  );
}
