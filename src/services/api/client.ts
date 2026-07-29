import axios, { AxiosError } from "axios";
import { API_BASE_URL, ROLE_STORAGE_KEY, TOKEN_STORAGE_KEY } from "@/config/env";

export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const setToken = (jwt: string, role?: string) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, jwt);
  if (role) window.localStorage.setItem(ROLE_STORAGE_KEY, role);
};

export const clearToken = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(ROLE_STORAGE_KEY);
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Normalises Spring Boot error payloads + network failures into readable text. */
export function toErrorMessage(error: unknown): string {
  const err = error as AxiosError<{ message?: string; error?: string; details?: string }>;
  if (err?.code === "ECONNABORTED") return "The request timed out. Please try again.";
  if (err?.message === "Network Error" || !err?.response) {
    return "Cannot reach the server. Check that the backend is running and VITE_API_BASE_URL is correct.";
  }
  const data = err.response.data;
  return data?.message || data?.error || data?.details || `Request failed (${err.response.status})`;
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      // Expired / invalid JWT — drop the session so guards can redirect.
      if (getToken()) {
        clearToken();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("apnamart:unauthorized"));
        }
      }
    }
    return Promise.reject(error);
  },
);
