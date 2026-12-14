import { MapPin } from 'lucide-react';
import ShowtimeButton from './ShowtimeButton';
import type { TheatreShowtime } from '../types';

interface TheatreCardProps {
  theatre: TheatreShowtime;
}

export default function TheatreCard({ theatre }: TheatreCardProps) {
  return (
    <div className="bg-[#121218] border border-white/10 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div className="space-y-1.5 lg:max-w-sm">
        <h3 className="font-display font-semibold text-lg text-white">
          {theatre.theatreName}
        </h3>
        <div className="flex items-start gap-2 text-sm text-zinc-400">
          <MapPin className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
          <span>
            {theatre.address}, {theatre.city}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {theatre.shows.map((show) => (
          <ShowtimeButton key={show.id} show={show} />
        ))}
      </div>
    </div>
  );
}
