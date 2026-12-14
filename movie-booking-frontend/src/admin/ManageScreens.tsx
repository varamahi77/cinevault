import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { theatreService } from '../services/theatreService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../utils/format';
import type { Screen, Theatre } from '../types';

export default function ManageScreens() {
  const { showSuccess, showError } = useToast();
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [selectedTheatreId, setSelectedTheatreId] = useState<number | ''>('');
  const [screens, setScreens] = useState<Screen[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Screen | null>(null);
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(120);
  const [saving, setSaving] = useState(false);

  const loadTheatres = async () => {
    try {
      setLoading(true);
      const list = await theatreService.getAllTheatres();
      setTheatres(list);
      if (list.length > 0 && selectedTheatreId === '') {
        setSelectedTheatreId(list[0].id);
      }
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTheatres();
  }, []);

  const loadScreens = async (theatreId: number) => {
    try {
      const list = await theatreService.getScreensByTheatre(theatreId);
      setScreens(list);
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  useEffect(() => {
    if (selectedTheatreId !== '') {
      loadScreens(Number(selectedTheatreId));
    } else {
      setScreens([]);
    }
  }, [selectedTheatreId]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCapacity(120);
    setModalOpen(true);
  };

  const openEdit = (screen: Screen) => {
    setEditing(screen);
    setName(screen.name);
    setCapacity(screen.capacity);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedTheatreId === '') return;
    try {
      setSaving(true);
      if (editing) {
        await theatreService.updateScreen(editing.id, { name, capacity });
        showSuccess('Screen updated.');
      } else {
        await theatreService.createScreen(Number(selectedTheatreId), { name, capacity });
        showSuccess('Screen added.');
      }
      setModalOpen(false);
      await loadScreens(Number(selectedTheatreId));
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (screen: Screen) => {
    try {
      await theatreService.deleteScreen(screen.id);
      showSuccess(`Deleted screen "${screen.name}".`);
      setScreens((prev) => prev.filter((s) => s.id !== screen.id));
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white">Manage Screens</h1>
          <p className="text-sm text-zinc-400">Add and configure auditorium screens for each theatre.</p>
        </div>
        <button
          type="button"
          disabled={selectedTheatreId === ''}
          onClick={openCreate}
          className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-xs font-semibold text-white inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Screen</span>
        </button>
      </div>

      <div className="bg-[#121218] border border-white/10 rounded-xl p-4">
        <label className="block text-xs text-zinc-400 mb-1.5">Select Theatre</label>
        <select
          value={selectedTheatreId}
          onChange={(e) => setSelectedTheatreId(e.target.value ? Number(e.target.value) : '')}
          className="w-full sm:max-w-md px-3.5 py-2.5 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
        >
          {theatres.length === 0 && <option value="">No theatres created yet</option>}
          {theatres.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.city})
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading screens..." />
      ) : theatres.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-8 text-center text-sm text-zinc-400">
          Create a theatre first before adding screens.
        </div>
      ) : screens.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-8 text-center text-sm text-zinc-400">
          No screens configured for this theatre yet.
        </div>
      ) : (
        <div className="bg-[#121218] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-zinc-400 bg-[#0E0E14]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Screen Name</th>
                <th className="py-3.5 px-4 font-medium">Capacity</th>
                <th className="py-3.5 px-4 font-medium">Configured Seats</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {screens.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-medium text-white">{s.name}</td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">{s.capacity}</td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">{s.configuredSeatCount}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-300"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="p-2 rounded-lg border border-rose-500/25 hover:bg-rose-500/15 text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#121218] border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display font-bold text-xl text-white">
                {editing ? 'Edit Screen' : 'Add Screen'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300">Screen Name / Number</label>
                <input
                  required
                  placeholder="e.g., Screen 1 or Audi IMAX"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300">Seating Capacity</label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                />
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
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white"
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Screen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
