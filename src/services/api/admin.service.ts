import { api } from "./client";
import type {
  AccountStatus,
  Coupon,
  Deal,
  HomeCategory,
  HomeData,
  Seller,
  SellerReport,
  Transaction,
} from "@/types/api";

// ---- Seller ----
/** GET /sellers?status= */
export const getAllSellers = async (status?: AccountStatus) =>
  (await api.get<Seller[]>("/sellers", { params: status ? { status } : {} })).data;

/** GET /sellers/{id} */
export const getSellerById = async (id: number) => (await api.get<Seller>(`/sellers/${id}`)).data;

/** POST /sellers */
export const registerSeller = async (payload: Partial<Seller>) =>
  (await api.post<Seller>("/sellers", payload)).data;

/** POST /sellers/verify/{otp} */
export const verifySellerEmail = async (otp: string) =>
  (await api.post<Seller>(`/sellers/verify/${otp}`)).data;

/** PATCH /sellers */
export const updateSellerProfile = async (payload: Partial<Seller>) =>
  (await api.patch<Seller>("/sellers", payload)).data;

/** DELETE /sellers/{id} */
export const deleteSeller = async (id: number) => (await api.delete(`/sellers/${id}`)).data;

/** GET /sellers/report */
export const getSellerReport = async () => (await api.get<SellerReport>("/sellers/report")).data;

/** PATCH /api/seller/{id}/status/{status} (admin) */
export const updateSellerStatus = async (id: number, status: AccountStatus) =>
  (await api.patch<Seller>(`/api/seller/${id}/status/${status}`)).data;

// ---- Coupons (admin) ----
/** GET /api/coupons/admin/all */
export const getAllCoupons = async () => (await api.get<Coupon[]>("/api/coupons/admin/all")).data;

/** POST /api/coupons/admin/create */
export const createCoupon = async (payload: Partial<Coupon>) =>
  (await api.post<Coupon>("/api/coupons/admin/create", payload)).data;

/** DELETE /api/coupons/admin/delete/{id} */
export const deleteCoupon = async (id: number) =>
  (await api.delete(`/api/coupons/admin/delete/${id}`)).data;

// ---- Home categories / deals ----
/** GET /admin/home-category */
export const getHomeCategories = async () =>
  (await api.get<HomeCategory[]>("/admin/home-category")).data;

/** POST /home/categories */
export const createHomeCategories = async (categories: Partial<HomeCategory>[]) =>
  (await api.post<HomeData>("/home/categories", categories)).data;

/** POST /admin/deals */
export const createDeal = async (payload: Partial<Deal>) =>
  (await api.post<Deal>("/admin/deals", payload)).data;

/** PATCH /admin/deals/{id} */
export const updateDeal = async (id: number, payload: Partial<Deal>) =>
  (await api.patch<Deal>(`/admin/deals/${id}`, payload)).data;

/** DELETE /admin/deals/{id} */
export const deleteDeal = async (id: number) => (await api.delete(`/admin/deals/${id}`)).data;

// ---- Transactions ----
/** GET /api/transactions/seller */
export const getSellerTransactions = async () =>
  (await api.get<Transaction[]>("/api/transactions/seller")).data;

/** GET /api/transactions */
export const getAllTransactions = async () =>
  (await api.get<Transaction[]>("/api/transactions")).data;
