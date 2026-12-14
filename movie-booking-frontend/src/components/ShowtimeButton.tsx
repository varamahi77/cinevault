import { Link } from 'react-router-dom';
import { formatINR, formatShowTime } from '../utils/format';
import type { Show } from '../types';

interface ShowtimeButtonProps {
  show: Show;
}

export default function ShowtimeButton({ show }: ShowtimeButtonProps) {
  const soldOut = show.availableSeats <= 0;
  const fillingFast = !soldOut && show.totalSeats > 0 && show.availableSeats / show.totalSeats <= 0.25;

  if (soldOut) {
    return (
      <div
        className="px-4 py-2.5 rounded-lg border border-white/10 bg-[#0D0D12] opacity-50 cursor-not-allowed text-left min-w-[118px]"
        title="Sold Out"
      >
        <div className="font-mono text-sm font-semibold text-zinc-400 tabular-nums">
          {formatShowTime(show.showTime)}
        </div>
        <div className="text-[11px] text-zinc-500 mt-0.5">
          {show.format} · Sold out
        </div>
      </div>
    );
  }

  return (
    <Link
      to={`/shows/${show.id}/seats`}
      className={`group px-4 py-2.5 rounded-lg border transition-all min-w-[126px] text-left ${
        fillingFast
          ? 'border-amber-500/40 bg-[#171412] hover:border-amber-400 hover:bg-amber-500/10'
          : 'border-emerald-500/35 bg-[#121614] hover:border-violet-400 hover:bg-violet-600/15'
      }`}
    >
      <div className="font-mono text-sm font-semibold text-white group-hover:text-violet-300 tabular-nums whitespace-nowrap">
        {formatShowTime(show.showTime)}
      </div>
      <div className="text-[11px] text-zinc-400 mt-0.5 whitespace-nowrap tabular-nums">
        {show.format} · {show.availableSeats} left · {formatINR(show.silverPrice)}+
      </div>
    </Link>
  );
}
