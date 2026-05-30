import axios from 'axios';
import { useAuthStore } from '../stores/auth.store';
import { toast } from '../stores/toast.store';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Attach JWT token to every request ─────────────────────────────────────────
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Refresh + global error handling ───────────────────────────────────────────
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

// Errors we handle silently (either locally or via redirect — no toast needed)
const SILENT_STATUSES = new Set([401, 403, 404, 422]);

// Routes where we skip the generic error toast (they show inline errors)
const SILENT_PATHS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password'];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status: number | undefined = error.response?.status;
    const message: string = error.response?.data?.message ?? error.message ?? 'Something went wrong';

    // ── Token refresh on 401 ────────────────────────────────────────────────
    if (status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshSubscribers.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = data.data;

        useAuthStore.getState().setTokens(accessToken, newRefreshToken);
        refreshSubscribers.forEach((cb) => cb(accessToken));
        refreshSubscribers = [];

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch {
        useAuthStore.getState().logout();
        if (typeof window !== 'undefined') window.location.href = '/auth/login';
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    // ── Global error toast (skip silent statuses + auth-form routes) ────────
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      const isAuthRoute = SILENT_PATHS.some((p) => currentPath.includes(p));

      if (!SILENT_STATUSES.has(status ?? 0) && !isAuthRoute) {
        toast.error(message);
      }

      // Friendly message for 403
      if (status === 403 && !isAuthRoute) {
        toast.error('You do not have permission to perform this action.', 'Access Denied');
      }

      // Friendly message for 404 (only on explicit user actions, not background queries)
      if (status === 404 && originalRequest.method !== 'get' && !isAuthRoute) {
        toast.error('The requested resource was not found.', 'Not Found');
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
