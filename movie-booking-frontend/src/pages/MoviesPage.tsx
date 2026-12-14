import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { movieService } from '../services/movieService';
import MovieGrid from '../components/MovieGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../utils/format';
import type { Movie, MovieStatus } from '../types';

export default function MoviesPage() {
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('');
  const [genre, setGenre] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | MovieStatus>(
    (searchParams.get('status') as MovieStatus) || 'ALL'
  );

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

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
  const languages = useMemo(() => Array.from(new Set(safeMovies.map((m) => m.language))).sort(), [safeMovies]);
  const genres = useMemo(() => Array.from(new Set(safeMovies.map((m) => m.genre))).sort(), [safeMovies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return safeMovies.filter((m) => {
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (language && m.language !== language) return false;
      if (genre && m.genre !== genre) return false;
      if (q && !m.title.toLowerCase().includes(q) && !m.genre.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [movies, search, language, genre, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Movies</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Browse all active and upcoming cinema releases.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#121218] border border-white/10 rounded-lg self-start">
          {(['ALL', 'NOW_SHOWING', 'UPCOMING'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab === 'ALL' ? 'All Movies' : tab === 'NOW_SHOWING' ? 'Now Showing' : 'Upcoming'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#121218] border border-white/10 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by movie title or genre..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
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
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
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

      {loading ? (
        <LoadingSpinner label="Loading movie catalog..." />
      ) : error ? (
        <div className="bg-[#181214] border border-rose-500/30 rounded-xl p-6 text-sm text-rose-200">
          {error}
        </div>
      ) : (
        <MovieGrid
          movies={filtered}
          emptyMessage="No movies found matching your search or filter criteria."
        />
      )}
    </div>
  );
}
