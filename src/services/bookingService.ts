import api, { ensureArray } from './api';
import type { Booking } from '../types';

export const bookingService = {
  async createBooking(showId: number, showSeatIds: number[]): Promise<Booking> {
    const { data } = await api.post<Booking>('/api/bookings', { showId, showSeatIds });
    return data;
  },

  async getMyBookings(): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>('/api/bookings/my-bookings');
    return ensureArray<Booking>(data, 'bookings');
  },

  async getBookingById(id: number | string): Promise<Booking> {
    const { data } = await api.get<Booking>(`/api/bookings/${id}`);
    return data;
  },

  async cancelBooking(id: number): Promise<Booking> {
    const { data } = await api.post<Booking>(`/api/bookings/${id}/cancel`);
    return data;
  },
};
