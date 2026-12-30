import type { Lookup } from '../types';
import { http } from './client';

/** Brands and categories have the same four APIs. */
function lookupApi(url: '/brands' | '/categories') {
  return {
    list: async () => (await http.get<{ data: Lookup[] }>(url)).data.data,
    create: async (name: string, parent_id?: number | null) => (await http.post<{ data: Lookup }>(url, { name, parent_id })).data.data,
    update: async (id: number, name: string, parent_id?: number | null) =>
      (await http.put<{ data: Lookup }>(`${url}/${id}`, { name, parent_id })).data.data,
    remove: async (id: number) => {
      await http.delete(`${url}/${id}`);
    },
  };
}

export type LookupApi = ReturnType<typeof lookupApi>;
export const brandsApi = lookupApi('/brands');
export const categoriesApi = lookupApi('/categories');
