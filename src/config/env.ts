/**
 * Runtime configuration. Never hardcode backend URLs in components.
 * Configure via .env -> VITE_API_BASE_URL (see .env.example)
 */
export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, "") ??
  "http://localhost:5454";

export const APP_NAME = "ApnaMart";
export const TOKEN_STORAGE_KEY = "apnamart.jwt";
export const ROLE_STORAGE_KEY = "apnamart.role";
export const THEME_STORAGE_KEY = "apnamart.theme";
