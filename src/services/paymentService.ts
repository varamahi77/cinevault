import api from './api';
import type { Booking, UpiConfig } from '../types';

export const paymentService = {
  async getUpiConfig(): Promise<UpiConfig> {
    const { data } = await api.get<UpiConfig>('/api/payments/config');
    return data;
  },

  async simulateUpi(bookingId: number, simulatedConfirmed: boolean): Promise<Booking> {
    const { data } = await api.post<Booking>('/api/payments/upi/simulate', {
      bookingId,
      simulatedConfirmed,
    });
    return data;
  },

  async reserveCash(bookingId: number): Promise<Booking> {
    const { data } = await api.post<Booking>('/api/payments/cash', { bookingId });
    return data;
  },

  async verifyCashPayment(paymentId: number, confirmationNumber?: string): Promise<Booking> {
    const { data } = await api.post<Booking>(`/api/admin/payments/${paymentId}/verify-cash`, {
      confirmationNumber: confirmationNumber || null,
    });
    return data;
  },
};
