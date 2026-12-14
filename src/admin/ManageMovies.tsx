import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Star } from 'lucide-react';
import { movieService, type MoviePayload } from '../services/movieService';
import { useToast } from '../hooks/useToast';
import MoviePoster from '../components/MoviePoster';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, formatDate, formatDuration } from '../utils/format';
import type { Movie, MovieStatus } from '../types';

const EMPTY_FORM: MoviePayload = {
  title: '',
  description: '',
  language: 'English',
  genre: 'Action',
  durationMinutes: 140,
  certification: 'UA',
  rating: 8.0,
  releaseDate: new Date().toISOString().split('T')[0],
  status: 'NOW_SHOWING',
  featured: false,
  popular: false,
};

export default function ManageMovies() {
  const { showSuccess, showError } = useToast();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [form, setForm] = useState<MoviePayload>(EMPTY_FORM);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadMovies = async () => {
    try {
      setLoading(true);
      setMovies(await movieService.getMovies());
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const openCreateModal = () => {
    setEditingMovie(null);
    setForm(EMPTY_FORM);
    setPosterFile(null);
    setPosterPreview(null);
    setModalOpen(true);
  };

  const openEditModal = (movie: Movie) => {
    setEditingMovie(movie);
    setForm({
      title: movie.title,
      description: movie.description,
      language: movie.language,
      genre: movie.genre,
      durationMinutes: movie.durationMinutes,
      certification: movie.certification,
      rating: Number(movie.rating),
      releaseDate: movie.releaseDate,
      status: movie.status,
      featured: movie.featured,
      popular: movie.popular,
    });
    setPosterFile(null);
    setPosterPreview(null);
    setModalOpen(true);
  };

  const handleFileChange = (file: File | null) => {
    setPosterFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPosterPreview(url);
    } else {
      setPosterPreview(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      let saved: Movie;
      if (editingMovie) {
        saved = await movieService.updateMovie(editingMovie.id, form);
      } else {
        saved = await movieService.createMovie(form);
      }

      if (posterFile) {
        saved = await movieService.uploadPoster(saved.id, posterFile);
      }

      showSuccess(editingMovie ? 'Movie updated successfully.' : 'Movie added successfully.');
      setModalOpen(false);
      await loadMovies();
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (movie: Movie) => {
    try {
      await movieService.deleteMovie(movie.id);
      showSuccess(`Deleted "${movie.title}".`);
      setMovies((prev) => prev.filter((m) => m.id !== movie.id));
    } catch (err) {
      showError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-white">Manage Movies</h1>
          <p className="text-sm text-zinc-400">Add movies, set ratings, and upload poster artwork.</p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Movie</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading movies..." />
      ) : movies.length === 0 ? (
        <div className="bg-[#121218] border border-white/10 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-zinc-300">No movies added yet.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-violet-600 text-xs font-semibold text-white"
          >
            Add First Movie
          </button>
        </div>
      ) : (
        <div className="bg-[#121218] border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-zinc-400 bg-[#0E0E14]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Movie</th>
                <th className="py-3.5 px-4 font-medium">Language / Genre</th>
                <th className="py-3.5 px-4 font-medium">Duration</th>
                <th className="py-3.5 px-4 font-medium">Rating</th>
                <th className="py-3.5 px-4 font-medium">Release Date</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {movies.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-14 rounded overflow-hidden border border-white/10 shrink-0">
                        <MoviePoster posterUrl={m.posterUrl} title={m.title} className="w-full h-full" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{m.title}</p>
                        <p className="text-xs text-zinc-400">{m.certification}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-zinc-300">
                    {m.language} · {m.genre}
                  </td>
                  <td className="py-3 px-4 text-zinc-300 tabular-nums">
                    {formatDuration(m.durationMinutes)}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-white font-medium">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {Number(m.rating).toFixed(1)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-zinc-300 tabular-nums">{formatDate(m.releaseDate)}</td>
                  <td className="py-3 px-4 text-xs text-zinc-200">{m.status}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(m)}
                        className="p-2 rounded-lg border border-white/10 hover:bg-white/10 text-zinc-300 hover:text-white"
                        title="Edit movie"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        className="p-2 rounded-lg border border-rose-500/25 hover:bg-rose-500/15 text-rose-300"
                        title="Delete movie"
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

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121218] border border-white/15 rounded-2xl max-w-2xl w-full p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display font-bold text-xl text-white">
                {editingMovie ? 'Edit Movie' : 'Add New Movie'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-zinc-300">Title</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Language</label>
                  <input
                    required
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Genre</label>
                  <input
                    required
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Duration (minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    required
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Certification (U, UA, A)</label>
                  <input
                    required
                    value={form.certification}
                    onChange={(e) => setForm({ ...form, certification: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Rating (0.0 – 10.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    required
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Release Date</label>
                  <input
                    type="date"
                    required
                    value={form.releaseDate}
                    onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as MovieStatus })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  >
                    <option value="NOW_SHOWING">NOW_SHOWING</option>
                    <option value="UPCOMING">UPCOMING</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>

                <div className="flex items-center gap-6 pt-5">
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    />
                    <span>Featured Banner</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.popular}
                      onChange={(e) => setForm({ ...form, popular: e.target.checked })}
                    />
                    <span>Popular Section</span>
                  </label>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-zinc-300">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#09090D] border border-white/10 text-sm text-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="text-xs text-zinc-300">Movie Poster (JPG, PNG, WEBP)</label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-24 rounded-lg overflow-hidden border border-white/10 bg-[#09090D] shrink-0">
                      {posterPreview ? (
                        <img src={posterPreview} alt="Poster preview" className="w-full h-full object-cover" />
                      ) : (
                        <MoviePoster
                          posterUrl={editingMovie?.posterUrl}
                          title={form.title || 'Poster'}
                          className="w-full h-full"
                        />
                      )}
                    </div>
                    <label className="px-4 py-2.5 rounded-lg border border-white/15 bg-[#09090D] hover:bg-white/5 text-xs font-medium text-zinc-200 cursor-pointer inline-flex items-center gap-2">
                      <Upload className="w-4 h-4 text-violet-400" />
                      <span>{posterFile ? posterFile.name : 'Choose Poster File'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </div>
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
                  {saving ? 'Saving...' : editingMovie ? 'Save Changes' : 'Create Movie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
