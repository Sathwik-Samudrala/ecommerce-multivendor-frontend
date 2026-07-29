import { api } from "./client";
import type { ApiMessage, AuthResponse, Seller, User, UserRole } from "@/types/api";

/** POST /auth/sent/login-signup-otp — prefix email with `signing_` for existing accounts. */
export const sendLoginSignupOtp = async (email: string, role: UserRole) =>
  (await api.post<ApiMessage>("/auth/sent/login-signup-otp", { email, role })).data;

/** POST /auth/signup */
export const signup = async (payload: { email: string; fullName: string; otp: string }) =>
  (await api.post<AuthResponse>("/auth/signup", payload)).data;

/** POST /auth/signing */
export const signing = async (payload: { email: string; otp: string }) =>
  (await api.post<AuthResponse>("/auth/signing", payload)).data;

/** POST /sellers/login */
export const sellerLogin = async (payload: { email: string; otp: string }) =>
  (await api.post<AuthResponse>("/sellers/login", payload)).data;

/** GET /user/profile */
export const getUserProfile = async () => (await api.get<User>("/user/profile")).data;

/** GET /sellers/profile */
export const getSellerProfile = async () => (await api.get<Seller>("/sellers/profile")).data;
