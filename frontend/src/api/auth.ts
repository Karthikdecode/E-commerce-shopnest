import type { User, UserType } from '../types';
import { http, type Tokens } from './client';

export const authApi = {
  login: async (email: string, password: string, user_type: UserType) =>
    (await http.post<{ data: Tokens }>('/auth/login', { email, password, user_type })).data.data,
  register: async (name: string, email: string, password: string) =>
    (await http.post<{ data: Tokens }>('/auth/register', { name, email, password })).data.data,
  updateProfile: async (input: { mobile: string; address: string; pincode: string }) => {
    await http.put('/auth/profile', input);
  },
  me: async () => (await http.get<{ data: User }>('/auth/me')).data.data,
};
