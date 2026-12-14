import api, { ensureArray } from './api';
import type { Screen, Seat, SeatCategory, Theatre, TheatreShowtime } from '../types';

export interface TheatrePayload {
  name: string;
  city: string;
  address: string;
  contactNumber?: string;
}

export interface ScreenPayload {
  name: string;
  capacity: number;
}

export interface SeatItemPayload {
  rowLabel: string;
  seatNumber: number;
  category: SeatCategory;
  active: boolean;
}

export const theatreService = {
  async getAllTheatres(): Promise<Theatre[]> {
    const { data } = await api.get<Theatre[]>('/api/theatres');
    return ensureArray<Theatre>(data, 'theatres');
  },

  async getTheatresByMovie(movieId: number | string, date?: string): Promise<TheatreShowtime[]> {
    const { data } = await api.get<TheatreShowtime[]>(`/api/movies/${movieId}/theatres`, {
      params: date ? { date } : undefined,
    });
    return ensureArray<TheatreShowtime>(data, 'theatre showtimes');
  },

  async createTheatre(payload: TheatrePayload): Promise<Theatre> {
    const { data } = await api.post<Theatre>('/api/admin/theatres', payload);
    return data;
  },

  async updateTheatre(id: number, payload: TheatrePayload): Promise<Theatre> {
    const { data } = await api.put<Theatre>(`/api/admin/theatres/${id}`, payload);
    return data;
  },

  async deleteTheatre(id: number): Promise<void> {
    await api.delete(`/api/admin/theatres/${id}`);
  },

  async getScreensByTheatre(theatreId: number): Promise<Screen[]> {
    const { data } = await api.get<Screen[]>(`/api/admin/theatres/${theatreId}/screens`);
    return ensureArray<Screen>(data, 'screens');
  },

  async createScreen(theatreId: number, payload: ScreenPayload): Promise<Screen> {
    const { data } = await api.post<Screen>(`/api/admin/theatres/${theatreId}/screens`, payload);
    return data;
  },

  async updateScreen(screenId: number, payload: ScreenPayload): Promise<Screen> {
    const { data } = await api.put<Screen>(`/api/admin/screens/${screenId}`, payload);
    return data;
  },

  async deleteScreen(screenId: number): Promise<void> {
    await api.delete(`/api/admin/screens/${screenId}`);
  },

  async getSeatsByScreen(screenId: number): Promise<Seat[]> {
    const { data } = await api.get<Seat[]>(`/api/admin/screens/${screenId}/seats`);
    return ensureArray<Seat>(data, 'seats');
  },

  async configureSeats(screenId: number, seats: SeatItemPayload[], replaceExisting: boolean): Promise<Seat[]> {
    const { data } = await api.post<Seat[]>(`/api/admin/screens/${screenId}/seats`, {
      seats,
      replaceExisting,
    });
    return ensureArray<Seat>(data, 'seats');
  },

  async toggleSeatActive(seatId: number, active: boolean): Promise<Seat> {
    const { data } = await api.patch<Seat>(`/api/admin/seats/${seatId}/status`, null, {
      params: { active },
    });
    return data;
  },
};
