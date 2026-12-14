import api, { ensureArray } from './api';
import type { Movie, MovieStatus } from '../types';

export interface MoviePayload {
  title: string;
  description: string;
  language: string;
  genre: string;
  durationMinutes: number;
  certification: string;
  rating: number;
  releaseDate: string;
  status: MovieStatus;
  featured: boolean;
  popular: boolean;
}

export const movieService = {
  async getMovies(params?: {
    search?: string;
    language?: string;
    genre?: string;
    status?: MovieStatus;
  }): Promise<Movie[]> {
    const { data } = await api.get<Movie[]>('/api/movies', { params });
    return ensureArray<Movie>(data, 'movies');
  },

  async getMovieById(id: number | string): Promise<Movie> {
    const { data } = await api.get<Movie>(`/api/movies/${id}`);
    return data;
  },

  async createMovie(payload: MoviePayload): Promise<Movie> {
    const { data } = await api.post<Movie>('/api/admin/movies', payload);
    return data;
  },

  async updateMovie(id: number, payload: MoviePayload): Promise<Movie> {
    const { data } = await api.put<Movie>(`/api/admin/movies/${id}`, payload);
    return data;
  },

  async deleteMovie(id: number): Promise<void> {
    await api.delete(`/api/admin/movies/${id}`);
  },

  async uploadPoster(id: number, file: File): Promise<Movie> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<Movie>(`/api/admin/movies/${id}/poster`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
