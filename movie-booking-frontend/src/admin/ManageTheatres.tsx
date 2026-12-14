import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { theatreService, type TheatrePayload } from '../services/theatreService';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage } from '../utils/format';
import type { Theatre } from '../types';

const EMPTY_FORM: TheatrePayload = {
  name: '',
  city: '',
  address: '',
  contactNumber: '',
};

export default function ManageTheatres() {
  const { showSuccess, showError } = useToast();
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Theatre | null>(null);
  const [form, setForm] = useState<TheatrePayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setTheatres(await theatreService.getAllTheatres());
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (t: Theatre) => {
    setEditing(t);
    setForm({
      name: t.name,
      city: t.city,
      address: t.address,
      contactNumber: t.contactNumber || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editing) {
        await theatreService.updateTheatre(editing.id, form);
        showSuccess('Theatre updated.');
      } else {
        await theatreService.createTheatre(form);
        showSuccess('Theatre created.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t: Theatre) => {
    try {
      await theatreService.deleteTheatre(t.id);
      showSuccess(`Deleted "${t.name}".`);
      setTheatres((prev) => prev.filter((item) => item.id !== t.id));
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white">Manage Theatres</h1>
          <p className="text-sm text-zinc-400">Register cinema venues, cities, and street addresses.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Theatre</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading theatres..." />
      ) : theatres.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-zinc-300">No theatres added yet.</p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-lg bg-violet-600 text-xs font-semibold text-white"
          >
            Add First Theatre
          </button>
        </div>
      ) : (
        <div className="bg-[#121218] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-zinc-400 bg-[#0E0E14]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Theatre Name</th>
                <th className="py-3.5 px-4 font-medium">City</th>
                <th className="py-3.5 px-4 font-medium">Address</th>
                <th className="py-3.5 px-4 font-medium">Screens</th>
                <th className="py-3.5 px-4 font-medium">Contact</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {theatres.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-4 font-medium text-white">{t.name}</td>
                  <td className="py-3.5 px-4 text-zinc-300">{t.city}</td>
                  <td className="py-3.5 px-4 text-zinc-400 max-w-xs truncate">{t.address}</td>
                  <td className="py-3.5 px-4 text-zinc-200 tabular-nums">{t.screenCount}</td>
                  <td className="py-3.5 px-4 text-zinc-400 tabular-nums">{t.contactNumber || '—'}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(t)}
                        className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-300"
                        title="Edit theatre"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t)}
                        className="p-2 rounded-lg border border-rose-500/25 hover:bg-rose-500/15 text-rose-300"
                        title="Delete theatre"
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
          <div className="bg-[#121218] border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display font-bold text-xl text-white">
                {editing ? 'Edit Theatre' : 'Add Theatre'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300">Theatre Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300">City</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300">Full Address</label>
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300">Contact Number (optional)</label>
                <input
                  value={form.contactNumber || ''}
                  onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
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
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Theatre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
