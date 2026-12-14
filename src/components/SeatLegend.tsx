import { formatINR } from '../utils/format';

interface SeatLegendProps {
  silverPrice: number;
  goldPrice: number;
  balconyPrice: number;
}

export default function SeatLegend({ silverPrice, goldPrice, balconyPrice }: SeatLegendProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-zinc-300 bg-[#121218] border border-white/10 rounded-xl px-5 py-3.5">
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 rounded border border-sky-400/60 bg-[#16161F] inline-block" />
        <span className="tabular-nums">Silver ({formatINR(silverPrice)})</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 rounded border border-amber-400/60 bg-[#16161F] inline-block" />
        <span className="tabular-nums">Gold ({formatINR(goldPrice)})</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 rounded border border-violet-400/60 bg-[#16161F] inline-block" />
        <span className="tabular-nums">Balcony ({formatINR(balconyPrice)})</span>
      </div>
      <span className="hidden sm:inline text-zinc-600" aria-hidden="true">|</span>
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 rounded bg-violet-600 border border-violet-400 inline-block" />
        <span>Selected</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 rounded bg-zinc-800 border border-zinc-700 inline-block" />
        <span>Booked</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-4 h-4 rounded bg-zinc-900 border border-zinc-800 inline-block" />
        <span>Unavailable</span>
      </div>
    </div>
  );
}
