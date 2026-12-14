import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { movieService } from '../services/movieService';
import { theatreService } from '../services/theatreService';
import { showService, type ShowPayload } from '../services/showService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatINR, formatShowTime } from '../utils/format';
import type { Movie, Screen, Show, Theatre } from '../types';

export default function ManageShows() {
  const { showSuccess, showError } = useToast();
  const [shows, setShows] = useState<Show[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Show | null>(null);
  const [movieId, setMovieId] = useState<number | ''>('');
  const [theatreId, setTheatreId] = useState<number | ''>('');
  const [screenId, setScreenId] = useState<number | ''>('');
  const [showDate, setShowDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [showTime, setShowTime] = useState('19:30');
  const [format, setFormat] = useState('2D');
  const [silverPrice, setSilverPrice] = useState(180);
  const [goldPrice, setGoldPrice] = useState(280);
  const [balconyPrice, setBalconyPrice] = useState(420);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [s, m, t] = await Promise.all([
        showService.getAllShowsAdmin(),
        movieService.getMovies(),
        theatreService.getAllTheatres(),
      ]);
      setShows(s);
      setMovies(m);
      setTheatres(t);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (theatreId === '') {
      setScreens([]);
      setScreenId('');
      return;
    }
    const fetchScreens = async () => {
      try {
        const list = await theatreService.getScreensByTheatre(Number(theatreId));
        setScreens(list);
        if (!editing) {
          setScreenId(list.length > 0 ? list[0].id : '');
        }
      } catch (err) {
        showError(extractErrorMessage(err));
      }
    };
    fetchScreens();
  }, [theatreId, editing]);

  const priceValidationError = useMemo(() => {
    if (!(silverPrice < goldPrice && goldPrice < balconyPrice)) {
      return 'Prices must strictly satisfy Silver < Gold < Balcony.';
    }
    return null;
  }, [silverPrice, goldPrice, balconyPrice]);

  const openCreate = () => {
    setEditing(null);
    setMovieId(movies[0]?.id ?? '');
    setTheatreId(theatres[0]?.id ?? '');
    setShowDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    setShowTime('19:30');
    setFormat('2D');
    setSilverPrice(180);
    setGoldPrice(280);
    setBalconyPrice(420);
    setModalOpen(true);
  };

  const openEdit = (show: Show) => {
    setEditing(show);
    setMovieId(show.movieId);
    setTheatreId(show.theatreId);
    setScreenId(show.screenId);
    setShowDate(show.showDate);
    setShowTime(show.showTime.slice(0, 5));
    setFormat(show.format);
    setSilverPrice(Number(show.silverPrice));
    setGoldPrice(Number(show.goldPrice));
    setBalconyPrice(Number(show.balconyPrice));
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (priceValidationError) {
      showError(priceValidationError);
      return;
    }
    if (movieId === '' || theatreId === '' || screenId === '') {
      showError('Please select a movie, theatre, and screen.');
      return;
    }

    const payload: ShowPayload = {
      movieId: Number(movieId),
      theatreId: Number(theatreId),
      screenId: Number(screenId),
      showDate,
      showTime: showTime.length === 5 ? `${showTime}:00` : showTime,
      format,
      silverPrice,
      goldPrice,
      balconyPrice,
      status: 'ACTIVE',
    };

    try {
      setSaving(true);
      if (editing) {
        await showService.updateShow(editing.id, payload);
        showSuccess('Show updated successfully.');
      } else {
        await showService.createShow(payload);
        showSuccess('Show published successfully with show-specific seat pricing.');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancelShow = async (show: Show) => {
    try {
      await showService.cancelShow(show.id);
      showSuccess('Show cancelled.');
      await loadAll();
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white">Manage Shows &amp; Pricing</h1>
          <p className="text-sm text-zinc-400">
            Manually connect movies, theatres, screens, showtimes, and INR category prices.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Show</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading scheduled shows..." />
      ) : shows.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-zinc-300">No shows scheduled yet.</p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-lg bg-violet-600 text-xs font-semibold text-white"
          >
            Schedule First Show
          </button>
        </div>
      ) : (
        <div className="bg-[#121218] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-zinc-400 bg-[#0E0E14]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Movie</th>
                <th className="py-3.5 px-4 font-medium">Theatre / Screen</th>
                <th className="py-3.5 px-4 font-medium">Date &amp; Time</th>
                <th className="py-3.5 px-4 font-medium">Format</th>
                <th className="py-3.5 px-4 font-medium">Prices (S / G / B)</th>
                <th className="py-3.5 px-4 font-medium">Availability</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {shows.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-medium text-white">{s.movieTitle}</td>
                  <td className="py-3.5 px-4 text-zinc-300">
                    {s.theatreName} <span className="text-zinc-500">({s.screenName})</span>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                    {formatDate(s.showDate)} · {formatShowTime(s.showTime)}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300">{s.format}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-zinc-200 tabular-nums">
                    {formatINR(s.silverPrice)} / {formatINR(s.goldPrice)} / {formatINR(s.balconyPrice)}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                    {s.availableSeats}/{s.totalSeats}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className={s.status === 'ACTIVE' ? 'text-emerald-400' : 'text-rose-400'}>
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-300"
                        title="Edit show"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {s.status === 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() => handleCancelShow(s)}
                          className="p-2 rounded-lg border border-rose-500/25 hover:bg-rose-500/15 text-rose-300"
                          title="Cancel show"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121218] border border-white/15 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display font-bold text-xl text-white">
                {editing ? 'Edit Show' : 'Schedule New Show'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-zinc-300">Movie</label>
                  <select
                    required
                    value={movieId}
                    onChange={(e) => setMovieId(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  >
                    <option value="">Select Movie</option>
                    {movies.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.language})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Theatre</label>
                  <select
                    required
                    value={theatreId}
                    onChange={(e) => setTheatreId(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  >
                    <option value="">Select Theatre</option>
                    {theatres.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Screen</label>
                  <select
                    required
                    value={screenId}
                    onChange={(e) => setScreenId(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  >
                    <option value="">Select Screen</option>
                    {screens.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name} ({sc.configuredSeatCount} seats)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Show Date</label>
                  <input
                    type="date"
                    required
                    value={showDate}
                    onChange={(e) => setShowDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Start Time</label>
                  <input
                    type="time"
                    required
                    value={showTime}
                    onChange={(e) => setShowTime(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-zinc-300">Show Format (2D, 3D, IMAX, 4DX)</label>
                  <input
                    required
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="sm:col-span-2 grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-sky-300">Silver (₹)</label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      required
                      value={silverPrice}
                      onChange={(e) => setSilverPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-amber-300">Gold (₹)</label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      required
                      value={goldPrice}
                      onChange={(e) => setGoldPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-violet-300">Balcony (₹)</label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      required
                      value={balconyPrice}
                      onChange={(e) => setBalconyPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                    />
                  </div>
                </div>

                {priceValidationError && (
                  <p className="sm:col-span-2 text-xs text-rose-400">{priceValidationError}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || Boolean(priceValidationError)}
                  className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 text-xs font-semibold text-white"
                >
                  {saving ? 'Publishing...' : editing ? 'Save Show' : 'Publish Show'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
