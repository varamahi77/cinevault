import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import MoviePoster from './MoviePoster';
import type { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const releaseYear = movie.releaseDate ? new Date(movie.releaseDate + 'T00:00:00').getFullYear() : '';

  return (
    <article className="group flex flex-col bg-[#121218] border border-white/10 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/50">
      <Link to={`/movies/${movie.id}`} className="relative aspect-[2/3] w-full overflow-hidden bg-[#0E0E14] block">
        <MoviePoster
          posterUrl={movie.posterUrl}
          title={movie.title}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#121218] via-[#121218]/40 to-transparent pointer-events-none" />
      </Link>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="space-y-1.5">
          <Link to={`/movies/${movie.id}`} className="block">
            <h3 className="font-display font-semibold text-base text-white leading-snug line-clamp-1 group-hover:text-violet-300 transition-colors">
              {movie.title}
            </h3>
          </Link>
          <p className="text-xs text-zinc-400 line-clamp-1">
            {movie.certification}
            <span aria-hidden="true"> · </span>
            {movie.language}
            <span aria-hidden="true"> · </span>
            {movie.genre}
            {releaseYear ? (
              <>
                <span aria-hidden="true"> · </span>
                {releaseYear}
              </>
            ) : null}
          </p>
        </div>

        <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-medium text-white tabular-nums">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
            <span>{Number(movie.rating).toFixed(1)}</span>
            <span className="text-xs text-zinc-500">/10</span>
          </div>

          <Link
            to={movie.status === 'NOW_SHOWING' ? `/movies/${movie.id}/theatres` : `/movies/${movie.id}`}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            {movie.status === 'NOW_SHOWING' ? 'Book Tickets' : 'View Details'}
          </Link>
        </div>
      </div>
    </article>
  );
}
