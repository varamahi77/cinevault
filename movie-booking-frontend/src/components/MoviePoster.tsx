import { useState } from 'react';
import { Film } from 'lucide-react';
import { resolvePosterUrl } from '../utils/format';

interface MoviePosterProps {
  posterUrl: string | null | undefined;
  title: string;
  className?: string;
}

export default function MoviePoster({ posterUrl, title, className = '' }: MoviePosterProps) {
  const [hasError, setHasError] = useState(false);
  const resolved = resolvePosterUrl(posterUrl);

  if (!resolved || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#181822] via-[#121218] to-[#1D1330] text-center p-5 select-none ${className}`}
      >
        <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/25 flex items-center justify-center mb-3">
          <Film className="w-6 h-6 text-violet-400" />
        </div>
        <p className="font-display font-semibold text-sm text-zinc-200 line-clamp-2 max-w-[16ch]">
          {title}
        </p>
        <span className="mt-1.5 text-xs text-zinc-500">Poster unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={`${title} movie poster`}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
