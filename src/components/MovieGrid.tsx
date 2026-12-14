import MovieCard from './MovieCard';
import type { Movie } from '../types';

interface MovieGridProps {
  movies: Movie[];
  emptyMessage?: string;
}

export default function MovieGrid({ movies, emptyMessage = 'No movies available right now.' }: MovieGridProps) {
  if (movies.length === 0) {
    return (
      <div className="border border-white/10 bg-[#121218] rounded-xl py-12 px-6 text-center">
        <p className="text-sm text-zinc-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
