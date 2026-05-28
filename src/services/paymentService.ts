import { Payment, PaymentStatusEnum } from '../models';
import { authorizedFetch } from './authFetch';

export const paymentService = {
  async getByReservation(reservationId: number): Promise<Payment[]> {
    return authorizedFetch(`/payment/reservation/${reservationId}`, {
      method: 'GET',
    }) as Promise<Payment[]>;
  },

  async updateStatus(paymentId: number, status: PaymentStatusEnum): Promise<Payment> {
    return authorizedFetch(`/payment/${paymentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }) as Promise<Payment>;
  },
};
