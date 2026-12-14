import type { ShowSeat } from '../types';
import { formatINR } from '../utils/format';

interface SeatProps {
  seat: ShowSeat;
  selected: boolean;
  onToggle: (seat: ShowSeat) => void;
}

export default function Seat({ seat, selected, onToggle }: SeatProps) {
  const isBooked = seat.status === 'BOOKED';
  const isDisabled = seat.status === 'DISABLED';
  const unavailable = isBooked || isDisabled;

  const categoryRing =
    seat.category === 'BALCONY'
      ? 'border-violet-400/60 text-violet-200 hover:border-violet-300 hover:bg-violet-500/20'
      : seat.category === 'GOLD'
      ? 'border-amber-400/60 text-amber-200 hover:border-amber-300 hover:bg-amber-500/20'
      : 'border-sky-400/50 text-sky-200 hover:border-sky-300 hover:bg-sky-500/20';

  const selectedStyle =
    seat.category === 'BALCONY'
      ? 'bg-violet-600 border-violet-400 text-white shadow-[0_0_12px_rgba(124,58,237,0.45)]'
      : seat.category === 'GOLD'
      ? 'bg-amber-500 border-amber-300 text-zinc-950 font-bold shadow-[0_0_12px_rgba(245,158,11,0.35)]'
      : 'bg-sky-500 border-sky-300 text-zinc-950 font-bold shadow-[0_0_12px_rgba(14,165,233,0.35)]';

  let stateClass = `bg-[#16161F] ${categoryRing}`;
  if (isBooked) {
    stateClass = 'bg-zinc-800/80 border-zinc-700/60 text-zinc-500 cursor-not-allowed';
  } else if (isDisabled) {
    stateClass = 'bg-zinc-900/40 border-zinc-800/40 text-zinc-600 cursor-not-allowed line-through';
  } else if (selected) {
    stateClass = selectedStyle;
  }

  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={() => onToggle(seat)}
      title={`${seat.seatCode} · ${seat.category} · ${formatINR(seat.price)} · ${seat.status}`}
      aria-label={`Seat ${seat.seatCode}, ${seat.category}, ${formatINR(seat.price)}, ${
        selected ? 'Selected' : seat.status
      }`}
      className={`w-9 h-9 rounded-lg border text-xs font-mono font-medium transition-all duration-150 flex items-center justify-center shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-violet-400 ${stateClass}`}
    >
      {seat.seatNumber}
    </button>
  );
}
