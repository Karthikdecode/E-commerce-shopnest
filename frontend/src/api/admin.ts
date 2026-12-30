import type { Masterdata, Permission, Role, StaffUser } from '../types';
import { http } from './client';

export type MasterdataInput = Omit<Masterdata, 'id' | 'is_system'>;

export const masterdataApi = {
  list: async () => (await http.get<{ data: Masterdata[] }>('/masterdata')).data.data,
  create: async (input: MasterdataInput) => {
    await http.post('/masterdata', input);
  },
  update: async (id: number, input: MasterdataInput) => {
    await http.put(`/masterdata/${id}`, input);
  },
  remove: async (id: number) => {
    await http.delete(`/masterdata/${id}`);
  },
};

export const rolesApi = {
  list: async () => (await http.get<{ data: Role[] }>('/roles')).data.data,
  permissions: async () => (await http.get<{ data: Permission[] }>('/roles/permissions')).data.data,
  savePermissions: async (id: number, permissions: string[]) => {
    await http.put(`/roles/${id}/permissions`, { permissions });
  },
};

export const usersApi = {
  list: async () => (await http.get<{ data: StaffUser[] }>('/users')).data.data,
  create: async (input: { name: string; email: string; password: string; role_id: string }) => {
    await http.post('/users', input);
  },
  setActive: async (id: number, is_active: boolean) => {
    await http.put(`/users/${id}/active`, { is_active });
  },
};
