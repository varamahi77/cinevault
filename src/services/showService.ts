import api, { ensureArray } from './api';
import type { Show, ShowSeat, ShowStatus } from '../types';

export interface ShowPayload {
  movieId: number;
  theatreId: number;
  screenId: number;
  showDate: string;
  showTime: string;
  format: string;
  silverPrice: number;
  goldPrice: number;
  balconyPrice: number;
  status?: ShowStatus;
}

export const showService = {
  async getShowsByMovie(movieId: number | string, date?: string): Promise<Show[]> {
    const { data } = await api.get<Show[]>(`/api/movies/${movieId}/shows`, {
      params: date ? { date } : undefined,
    });
    return ensureArray<Show>(data, 'shows');
  },

  async getShowById(showId: number | string): Promise<Show> {
    const { data } = await api.get<Show>(`/api/shows/${showId}`);
    return data;
  },

  async getShowSeats(showId: number | string): Promise<ShowSeat[]> {
    const { data } = await api.get<ShowSeat[]>(`/api/shows/${showId}/seats`);
    return ensureArray<ShowSeat>(data, 'show seats');
  },

  async getAllShowsAdmin(): Promise<Show[]> {
    const { data } = await api.get<Show[]>('/api/admin/shows');
    return ensureArray<Show>(data, 'shows');
  },

  async createShow(payload: ShowPayload): Promise<Show> {
    const { data } = await api.post<Show>('/api/admin/shows', payload);
    return data;
  },

  async updateShow(id: number, payload: ShowPayload): Promise<Show> {
    const { data } = await api.put<Show>(`/api/admin/shows/${id}`, payload);
    return data;
  },

  async cancelShow(id: number): Promise<void> {
    await api.delete(`/api/admin/shows/${id}`);
  },
};
