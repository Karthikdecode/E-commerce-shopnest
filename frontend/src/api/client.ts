import axios from 'axios';
import { env } from '../config/env';

export const http = axios.create({ baseURL: env.apiBaseUrl });

// Both tokens are kept in localStorage.
const ACCESS = 'shopnest_token';
const REFRESH = 'shopnest_refresh';
export interface Tokens {
  token: string;
  refresh_token: string;
}
export function saveTokens({ token, refresh_token }: Tokens) {
  localStorage.setItem(ACCESS, token);
  localStorage.setItem(REFRESH, refresh_token);
}
export function clearTokens() {
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
}
export const hasTokens = () => !!localStorage.getItem(REFRESH);

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler: () => void) => (onSessionExpired = handler);

// Send the access token with every request.
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If many requests need a new token at once, they all wait for one refresh call.
let refreshing: Promise<void> | null = null;

function refreshTokens(): Promise<void> {
  refreshing ??= http
    .post<{ data: Tokens }>('/auth/refresh', { refresh_token: localStorage.getItem(REFRESH) })
    .then((res) => saveTokens(res.data.data))
    .finally(() => (refreshing = null));
  return refreshing;
}

/** An API error with the server's message and the message for each wrong field. */
export class ApiError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

// Every response is { status, message, data }. Turn failures into ApiError.
http.interceptors.response.use(undefined, async (error) => {
  const request = error.config;
  // Access token expired: get a new one and repeat the request once.
  // The sign-in calls are left out, otherwise a failed refresh would wait for itself.
  const isSignInCall = /^\/auth\/(login|register|refresh)/.test(request?.url ?? '');
  if (error.response?.status === 401 && hasTokens() && !request._retried && !isSignInCall) {
    request._retried = true;
    try {
      await refreshTokens();
      return http(request);
    } catch {
      clearTokens();
      onSessionExpired();
    }
  }
  const body = error.response?.data;
  return Promise.reject(new ApiError(body?.message ?? 'Cannot reach the server', body?.fields));
});
