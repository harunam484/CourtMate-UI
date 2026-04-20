import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

// ─── Token Helpers ────────────────────────────────────────────────────────────

export const setTokens = (accessToken: string) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('accessToken', accessToken);
};

export const getAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;

  // 1. Direct localStorage
  const direct = localStorage.getItem('accessToken');
  if (direct) return direct;

  // 2. Fallback: Zustand persisted store
  try {
    const store = localStorage.getItem('courtmate-auth-store');
    if (store) {
      const parsed = JSON.parse(store);
      return parsed?.state?.tokens?.accessToken ?? null;
    }
  } catch {
    return null;
  }

  return null;
};

export const deleteTokens = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('courtmate-auth-store');
};

// ─── Cookie Helpers (for middleware) ─────────────────────────────────────────

export const setAuthCookie = (token: string) => {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 7; // 7 days
  document.cookie = `token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
};

export const clearAuthCookie = () => {
  if (typeof document === 'undefined') return;
  document.cookie = 'token=; path=/; max-age=0';
};

// ─── Request Interceptor ──────────────────────────────────────────────────────

API.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ─── Response Interceptor ─────────────────────────────────────────────────────

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';

    // Don't redirect on auth endpoints themselves
    const isAuthEndpoint = ['/auth/login', '/auth/register'].some((e) =>
      url.includes(e)
    );

    if (status === 401 && !isAuthEndpoint) {
      deleteTokens();
      clearAuthCookie();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default API;