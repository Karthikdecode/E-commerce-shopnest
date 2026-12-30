import type { Product, Review } from '../types';
import { http } from './client';

export const storeApi = {
  reviews: async (id: number) => (await http.get<{ data: Review[] }>(`/public/products/${id}/reviews`)).data.data,
  saveReview: async (input: { product_id: number; rating: number; comment: string }) => {
    await http.post('/reviews', input);
  },
  list: async () => (await http.get<{ data: Product[] }>('/public/products')).data.data,
  get: async (id: string) => (await http.get<{ data: Product }>(`/public/products/${id}`)).data.data,
};
