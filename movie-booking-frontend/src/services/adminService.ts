import api, { ensureArray } from './api';
import type { AdminDashboardStats, Booking, User } from '../types';

export const adminService = {
  async getDashboard(): Promise<AdminDashboardStats> {
    const { data } = await api.get<AdminDashboardStats>('/api/admin/dashboard');
    return data;
  },

  async getBookings(query?: string, status?: string): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>('/api/admin/bookings', {
      params: {
        ...(query ? { query } : {}),
        ...(status && status !== 'ALL' ? { status } : {}),
      },
    });
    return ensureArray<Booking>(data, 'bookings');
  },

  async getCustomers(): Promise<User[]> {
    const { data } = await api.get<User[]>('/api/admin/customers');
    return ensureArray<User>(data, 'customers');
  },
};
