import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { theatreService, type SeatItemPayload } from '../services/theatreService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../utils/format';
import type { Screen, Seat, SeatCategory, Theatre } from '../types';

export default function ManageSeats() {
  const { showSuccess, showError } = useToast();
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [selectedTheatreId, setSelectedTheatreId] = useState<number | ''>('');
  const [screens, setScreens] = useState<Screen[]>([]);
  const [selectedScreenId, setSelectedScreenId] = useState<number | ''>('');
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Quick Layout Generator Config
  const [balconyRows, setBalconyRows] = useState(2);
  const [goldRows, setGoldRows] = useState(3);
  const [silverRows, setSilverRows] = useState(3);
  const [seatsPerRow, setSeatsPerRow] = useState(10);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const list = await theatreService.getAllTheatres();
        setTheatres(list);
        if (list.length > 0) setSelectedTheatreId(list[0].id);
      } catch (err) {
        showError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (selectedTheatreId === '') {
      setScreens([]);
      setSelectedScreenId('');
      return;
    }
    const loadScreens = async () => {
      try {
        const list = await theatreService.getScreensByTheatre(Number(selectedTheatreId));
        setScreens(list);
        setSelectedScreenId(list.length > 0 ? list[0].id : '');
      } catch (err) {
        showError(extractErrorMessage(err));
      }
    };
    loadScreens();
  }, [selectedTheatreId]);

  const loadSeats = async (screenId: number) => {
    try {
      const list = await theatreService.getSeatsByScreen(screenId);
      setSeats(list);
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  useEffect(() => {
    if (selectedScreenId !== '') {
      loadSeats(Number(selectedScreenId));
    } else {
      setSeats([]);
    }
  }, [selectedScreenId]);

  const selectedScreen = useMemo(
    () => screens.find((s) => s.id === Number(selectedScreenId)) || null,
    [screens, selectedScreenId]
  );

  const handleGenerateAndSave = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedScreenId === '') return;

    const totalGenerated = (balconyRows + goldRows + silverRows) * seatsPerRow;
    if (selectedScreen && totalGenerated > selectedScreen.capacity) {
      showError(
        `Generated seats (${totalGenerated}) exceed screen capacity (${selectedScreen.capacity}).`
      );
      return;
    }

    const payload: SeatItemPayload[] = [];
    let rowCharCode = 65; // 'A'

    const pushRows = (count: number, category: SeatCategory) => {
      for (let r = 0; r < count; r++) {
        const rowLabel = String.fromCharCode(rowCharCode++);
        for (let num = 1; num <= seatsPerRow; num++) {
          payload.push({
            rowLabel,
            seatNumber: num,
            category,
            active: true,
          });
        }
      }
    };

    pushRows(balconyRows, 'BALCONY');
    pushRows(goldRows, 'GOLD');
    pushRows(silverRows, 'SILVER');

    try {
      setSaving(true);
      const saved = await theatreService.configureSeats(Number(selectedScreenId), payload, true);
      setSeats(saved);
      showSuccess(`Configured ${saved.length} seats for screen "${selectedScreen?.name}".`);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSeat = async (seat: Seat) => {
    try {
      const updated = await theatreService.toggleSeatActive(seat.id, !seat.active);
      setSeats((prev) => prev.map((s) => (s.id === seat.id ? updated : s)));
      showSuccess(`Seat ${seat.seatCode} marked ${updated.active ? 'active' : 'disabled'}.`);
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  const rowsGrouped = useMemo(() => {
    const map = new Map<string, Seat[]>();
    for (const s of seats) {
      const arr = map.get(s.rowLabel) || [];
      arr.push(s);
      map.set(s.rowLabel, arr);
    }
    return Array.from(map.entries());
  }, [seats]);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-white">Manage Screen Seat Layouts</h1>
        <p className="text-sm text-zinc-400">
          Configure Silver, Gold, and Balcony rows per screen and toggle seat availability.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading theatres and screens..." />
      ) : (
        <>
          <div className="bg-[#121218] border border-white/10 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Theatre</label>
              <select
                value={selectedTheatreId}
                onChange={(e) => setSelectedTheatreId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
              >
                {theatres.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Screen</label>
              <select
                value={selectedScreenId}
                onChange={(e) => setSelectedScreenId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
              >
                {screens.length === 0 && <option value="">No screens in selected theatre</option>}
                {screens.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Capacity: {s.capacity})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedScreen && (
            <form
              onSubmit={handleGenerateAndSave}
              className="bg-[#121218] border border-white/10 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-semibold text-base text-white">
                  Configure Seating Grid for {selectedScreen.name}
                </h2>
                <span className="text-xs text-zinc-400 tabular-nums">
                  Total seats to create: {(balconyRows + goldRows + silverRows) * seatsPerRow} / {selectedScreen.capacity} capacity
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-violet-300">Balcony Rows</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={balconyRows}
                    onChange={(e) => setBalconyRows(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-amber-300">Gold Rows</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={goldRows}
                    onChange={(e) => setGoldRows(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-sky-300">Silver Rows</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={silverRows}
                    onChange={(e) => setSilverRows(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Seats Per Row</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={seatsPerRow}
                    onChange={(e) => setSeatsPerRow(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || balconyRows + goldRows + silverRows === 0}
                className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 text-xs font-semibold text-white transition-colors"
              >
                {saving ? 'Saving Layout...' : 'Apply & Save Seat Layout'}
              </button>
            </form>
          )}

          {/* Visual Preview / Individual Seat Toggle */}
          <div className="bg-[#121218] border border-white/10 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-semibold text-base text-white">
                Current Configured Seats ({seats.length})
              </h2>
              <span className="text-xs text-zinc-400">
                Click any seat to toggle active / disabled status
              </span>
            </div>

            {rowsGrouped.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No seats configured on this screen yet. Use the layout generator above to save seats.
              </p>
            ) : (
              <div className="overflow-x-auto cinema-scroll pb-2">
                <div className="min-w-max space-y-2.5">
                  {rowsGrouped.map(([rowLabel, rowSeats]) => (
                    <div key={rowLabel} className="flex items-center gap-3">
                      <span className="w-8 text-xs font-mono font-semibold text-zinc-400 text-right">
                        {rowLabel}
                      </span>
                      <span className="w-16 text-[10px] uppercase text-zinc-500">
                        {rowSeats[0]?.category}
                      </span>
                      <div className="flex items-center gap-2">
                        {rowSeats.map((seat) => {
                          const catColor = !seat.active
                            ? 'bg-zinc-900 border-zinc-800 text-zinc-600 line-through'
                            : seat.category === 'BALCONY'
                            ? 'bg-[#171225] border-violet-500/50 text-violet-200'
                            : seat.category === 'GOLD'
                            ? 'bg-[#1D1810] border-amber-500/50 text-amber-200'
                            : 'bg-[#101822] border-sky-500/50 text-sky-200';
                          return (
                            <button
                              key={seat.id}
                              type="button"
                              onClick={() => handleToggleSeat(seat)}
                              title={`${seat.seatCode} (${seat.category}) - Click to toggle`}
                              className={`w-8 h-8 rounded border text-[11px] font-mono tabular-nums transition-colors ${catColor}`}
                            >
                              {seat.seatNumber}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
