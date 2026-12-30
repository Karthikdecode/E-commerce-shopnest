import type { Product } from '../types';
import { http } from './client';

export const productsApi = {
  list: async () => (await http.get<{ data: Product[] }>('/products')).data.data,
  get: async (id: string) => (await http.get<{ data: Product }>(`/products/${id}`)).data.data,
  create: async (form: FormData) => (await http.post<{ data: Product }>('/products', form)).data.data,
  update: async (id: string, form: FormData) => (await http.put<{ data: Product }>(`/products/${id}`, form)).data.data,
  remove: async (id: number) => {
    await http.delete(`/products/${id}`);
  },
  generateSku: async (name: string, brand_id: string, category_id: string) =>
    (await http.post<{ data: { sku: string } }>('/products/generate-sku', { name, brand_id, category_id })).data.data.sku,
};
