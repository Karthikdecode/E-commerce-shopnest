import type { CartItem, Notification, Order } from '../types';
import { http } from './client';

export interface CheckoutInput {
  full_name: string;
  mobile: string;
  address: string;
  pincode: string;
  payment_method: string;
  upi_id: string;
  card_number: string;
  items: CartItem[];
}

export const ordersApi = {
  checkout: async (input: CheckoutInput) =>
    (await http.post<{ data: { order_id: number; total: number } }>('/orders/checkout', input)).data.data,
  mine: async () => (await http.get<{ data: Order[] }>('/orders/mine')).data.data,
  all: async () => (await http.get<{ data: Order[] }>('/orders')).data.data,
  setStatus: async (id: number, status: string) => {
    await http.put(`/orders/${id}/status`, { status });
  },
};

export const notificationsApi = {
  list: async () => (await http.get<{ data: Notification[] }>('/notifications')).data.data,
  readAll: async (link?: string) => {
    await http.put('/notifications/read-all', { link });
  },
};
